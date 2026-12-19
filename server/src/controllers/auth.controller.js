import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { sendPasswordResetEmail } from '../services/email.service.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  createResetToken,
  REFRESH_COOKIE_NAME,
  getRefreshCookieOptions,
} from '../utils/tokenUtils.js';

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    avatar: user.avatar,
    addresses: user.addresses,
    createdAt: user.createdAt,
  };
}

async function issueAuthSession(res, user) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save({ validateBeforeSave: false });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions());
  return accessToken;
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists', 'EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  // Public registration ALWAYS assigns customer role
  const user = await User.create({
    name,
    email,
    phone,
    passwordHash,
    role: 'customer',
  });

  const accessToken = await issueAuthSession(res, user);
  return sendSuccess(res, 201, 'Account created successfully', {
    accessToken,
    user: sanitizeUser(user),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash +refreshTokenHash');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }
  if (user.isBlocked) {
    throw new ApiError(403, 'Account is blocked. Contact D’VERA Cafe.', 'USER_BLOCKED');
  }

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    throw new ApiError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const accessToken = await issueAuthSession(res, user);
  return sendSuccess(res, 200, 'Signed in successfully', {
    accessToken,
    user: sanitizeUser(user),
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME];
  if (!incomingToken) {
    throw new ApiError(401, 'Refresh token missing', 'REFRESH_MISSING');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(incomingToken);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token', 'REFRESH_INVALID');
  }

  const user = await User.findById(decoded.sub).select('+refreshTokenHash');
  if (!user || !user.refreshTokenHash || user.refreshTokenHash !== hashToken(incomingToken)) {
    throw new ApiError(401, 'Session expired. Please sign in again.', 'SESSION_REVOKED');
  }
  if (user.isBlocked) {
    throw new ApiError(403, 'Account is blocked', 'USER_BLOCKED');
  }

  const accessToken = await issueAuthSession(res, user);
  return sendSuccess(res, 200, 'Token refreshed', { accessToken, user: sanitizeUser(user) });
});

export const logout = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME];
  if (incomingToken) {
    await User.findOneAndUpdate(
      { refreshTokenHash: hashToken(incomingToken) },
      { $unset: { refreshTokenHash: 1 } }
    );
  }
  res.clearCookie(REFRESH_COOKIE_NAME, { ...getRefreshCookieOptions(), maxAge: 0 });
  return sendSuccess(res, 200, 'Signed out successfully');
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email }).select('+passwordResetTokenHash +passwordResetExpires');

  // Always return generic response to prevent email enumeration
  if (user) {
    const { rawToken, hashedToken, expiresAt } = createResetToken();
    user.passwordResetTokenHash = hashedToken;
    user.passwordResetExpires = expiresAt;
    await user.save({ validateBeforeSave: false });

    sendPasswordResetEmail(email, rawToken).catch((err) =>
      console.error('Reset email failed:', err.message)
    );
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[DEV] Password reset token for ${email}: ${rawToken}`);
    }
  }

  return sendSuccess(
    res,
    200,
    'If an account exists for this email, password reset instructions have been sent.'
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;
  const hashed = hashToken(token);

  const user = await User.findOne({
    passwordResetTokenHash: hashed,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordHash +passwordResetTokenHash +passwordResetExpires');

  if (!user) {
    throw new ApiError(400, 'Invalid or expired password reset token', 'RESET_TOKEN_INVALID');
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;
  user.refreshTokenHash = undefined;
  await user.save({ validateBeforeSave: false });

  return sendSuccess(res, 200, 'Password reset successful. Please sign in.');
});

export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, 'Profile fetched', { user: sanitizeUser(req.user) });
});

export const updateMe = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  if (name !== undefined) req.user.name = name;
  if (phone !== undefined) req.user.phone = phone;
  await req.user.save();
  return sendSuccess(res, 200, 'Profile updated', { user: sanitizeUser(req.user) });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');
  const match = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!match) {
    throw new ApiError(400, 'Current password is incorrect', 'WRONG_PASSWORD');
  }
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
  return sendSuccess(res, 200, 'Password updated successfully');
});

export const addAddress = asyncHandler(async (req, res) => {
  if (req.body.isDefault) {
    req.user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }
  req.user.addresses.push(req.body);
  await req.user.save();
  return sendSuccess(res, 201, 'Address added', { addresses: req.user.addresses });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const addr = req.user.addresses.id(req.params.id);
  if (!addr) {
    throw new ApiError(404, 'Address not found', 'ADDRESS_NOT_FOUND');
  }
  if (req.body.isDefault) {
    req.user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }
  Object.assign(addr, req.body);
  await req.user.save();
  return sendSuccess(res, 200, 'Address updated', { addresses: req.user.addresses });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const addr = req.user.addresses.id(req.params.id);
  if (!addr) {
    throw new ApiError(404, 'Address not found', 'ADDRESS_NOT_FOUND');
  }
  addr.deleteOne();
  await req.user.save();
  return sendSuccess(res, 200, 'Address deleted', { addresses: req.user.addresses });
});
