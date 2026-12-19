import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/tokenUtils.js';
import { asyncHandler } from './asyncHandler.js';

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required', 'AUTH_REQUIRED');
  }

  const token = authHeader.split(' ')[1];
  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    throw new ApiError(401, 'Invalid or expired access token', 'TOKEN_INVALID');
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new ApiError(401, 'User account not found', 'USER_NOT_FOUND');
  }
  if (user.isBlocked) {
    throw new ApiError(403, 'Account has been blocked. Contact cafe support.', 'USER_BLOCKED');
  }

  req.user = user;
  next();
});
