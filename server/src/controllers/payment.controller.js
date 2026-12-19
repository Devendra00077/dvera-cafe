import crypto from 'crypto';
import { Order } from '../models/Order.js';
import { Cart } from '../models/Cart.js';
import { Coupon } from '../models/Coupon.js';
import { User } from '../models/User.js';
import { sendOrderConfirmationEmail } from '../services/email.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

function timingSafeHexEqual(a, b) {
  const bufA = Buffer.from(a || '', 'utf8');
  const bufB = Buffer.from(b || '', 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function markOrderPaidIdempotent(order, paymentId) {
  if (order.payment.status === 'Paid') return order;

  order.payment.status = 'Paid';
  order.payment.razorpayPaymentId = paymentId;
  order.payment.razorpaySignatureVerified = true;
  order.payment.paidAt = new Date();
  order.statusHistory.push({
    status: order.status,
    reason: `Payment captured (${paymentId})`,
  });
  await order.save();

  // Atomically increment coupon usedCount if a coupon was applied
  if (order.pricing?.couponCode) {
    await Coupon.findOneAndUpdate(
      { code: order.pricing.couponCode },
      { $inc: { usedCount: 1 } }
    );
  }

  // Clear customer's cart
  await Cart.findOneAndUpdate(
    { user: order.user },
    { $set: { items: [], appliedCouponCode: '' } }
  );

  // Fire-and-forget confirmation email
  User.findById(order.user)
    .select('email')
    .lean()
    .then((u) => {
      if (u?.email) return sendOrderConfirmationEmail(u.email, order);
      return null;
    })
    .catch(() => {});

  return order;
}

export const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { orderNumber, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    throw new ApiError(503, 'Razorpay secret not configured', 'RAZORPAY_NOT_CONFIGURED');
  }

  const order = await Order.findOne({ orderNumber, user: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found', 'ORDER_NOT_FOUND');
  if (order.payment.razorpayOrderId !== razorpay_order_id) {
    throw new ApiError(400, 'Razorpay order ID mismatch', 'PAYMENT_MISMATCH');
  }

  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (!timingSafeHexEqual(expected, razorpay_signature)) {
    order.payment.status = 'Failed';
    await order.save();
    throw new ApiError(400, 'Invalid payment signature verification', 'SIGNATURE_INVALID');
  }

  await markOrderPaidIdempotent(order, razorpay_payment_id);
  return sendSuccess(res, 200, 'Payment verified successfully', { order });
});

export const handleRazorpayWebhook = asyncHandler(async (req, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return res.status(503).json({ success: false, message: 'Webhook secret not configured' });
  }

  const signature = req.headers['x-razorpay-signature'];
  const rawBody = req.body; // Buffer from express.raw()
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  if (!timingSafeHexEqual(expected, signature)) {
    return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
  }

  const event = JSON.parse(rawBody.toString('utf8'));
  const paymentEntity = event.payload?.payment?.entity;
  const refundEntity = event.payload?.refund?.entity;

  if (event.event === 'payment.captured' && paymentEntity?.order_id) {
    const order = await Order.findOne({ 'payment.razorpayOrderId': paymentEntity.order_id });
    if (order) await markOrderPaidIdempotent(order, paymentEntity.id);
  } else if (event.event === 'payment.failed' && paymentEntity?.order_id) {
    const order = await Order.findOne({ 'payment.razorpayOrderId': paymentEntity.order_id });
    if (order && order.payment.status !== 'Paid') {
      order.payment.status = 'Failed';
      await order.save();
    }
  } else if (event.event === 'refund.processed' && refundEntity?.payment_id) {
    const order = await Order.findOne({ 'payment.razorpayPaymentId': refundEntity.payment_id });
    if (order) {
      order.payment.status = 'Refunded';
      order.payment.refundId = refundEntity.id;
      await order.save();
    }
  }

  return res.status(200).json({ success: true });
});
