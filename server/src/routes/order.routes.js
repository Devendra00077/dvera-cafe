import { Router } from 'express';
import * as cartCtrl from '../controllers/cart.controller.js';
import * as orderCtrl from '../controllers/order.controller.js';
import * as paymentCtrl from '../controllers/payment.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  addCartItemSchema,
  updateCartItemSchema,
  mergeCartSchema,
  validateCouponSchema,
  createOrderSchema,
  verifyRazorpaySchema,
  cancelOrderSchema,
} from '../validators/order.validator.js';

const router = Router();

// Cart (Auth required)
router.get('/cart', requireAuth, cartCtrl.getCart);
router.post('/cart/items', requireAuth, validate(addCartItemSchema), cartCtrl.addCartItem);
router.patch('/cart/items/:foodItemId', requireAuth, validate(updateCartItemSchema), cartCtrl.updateCartItem);
router.delete('/cart/items/:foodItemId', requireAuth, cartCtrl.removeCartItem);
router.delete('/cart', requireAuth, cartCtrl.clearCart);
router.post('/cart/merge', requireAuth, validate(mergeCartSchema), cartCtrl.mergeCart);

// Coupon Validation
router.post('/coupons/validate', requireAuth, validate(validateCouponSchema), cartCtrl.validateCoupon);

// Orders (Customer)
router.post('/orders', requireAuth, validate(createOrderSchema), orderCtrl.createOrder);
router.get('/orders/my', requireAuth, orderCtrl.getMyOrders);
router.get('/orders/:orderNumber', requireAuth, orderCtrl.getOrderByNumber);
router.patch('/orders/:orderNumber/cancel', requireAuth, validate(cancelOrderSchema), orderCtrl.cancelMyOrder);
router.post('/orders/:orderNumber/reorder', requireAuth, orderCtrl.reorder);

// Razorpay Verify (Webhook is mounted separately in app.js with express.raw())
router.post(
  '/payments/razorpay/verify',
  requireAuth,
  validate(verifyRazorpaySchema),
  paymentCtrl.verifyRazorpayPayment
);

export default router;
