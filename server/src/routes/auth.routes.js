import { Router } from 'express';
import * as authCtrl from '../controllers/auth.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { authLimiter } from '../middlewares/rateLimit.middleware.js';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
  changePasswordSchema,
  addressSchema,
} from '../validators/auth.validator.js';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), authCtrl.register);
router.post('/login', authLimiter, validate(loginSchema), authCtrl.login);
router.post('/refresh', authCtrl.refresh);
router.post('/logout', authCtrl.logout);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), authCtrl.forgotPassword);
router.post('/reset-password/:token', authLimiter, validate(resetPasswordSchema), authCtrl.resetPassword);

router.get('/me', requireAuth, authCtrl.getMe);
router.patch('/me', requireAuth, validate(updateProfileSchema), authCtrl.updateMe);
router.patch('/me/password', requireAuth, validate(changePasswordSchema), authCtrl.changePassword);
router.post('/me/addresses', requireAuth, validate(addressSchema), authCtrl.addAddress);
router.patch('/me/addresses/:id', requireAuth, validate(addressSchema.partial()), authCtrl.updateAddress);
router.delete('/me/addresses/:id', requireAuth, authCtrl.deleteAddress);

export default router;
