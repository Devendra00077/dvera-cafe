import { Cart } from '../models/Cart.js';
import { Order } from '../models/Order.js';
import { Coupon } from '../models/Coupon.js';
import { getRazorpay } from '../config/razorpay.js';
import { calculateCartPricing } from '../services/pricing.service.js';
import { generateOrderNumber } from '../utils/generateIds.js';
import { canTransitionOrder } from '../utils/orderStateMachine.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';
import { sendOrderConfirmationEmail } from '../services/email.service.js';

export const createOrder = asyncHandler(async (req, res) => {
  const { fulfillmentType, paymentMethod, couponCode, customerNote, addressId, deliveryAddress } = req.body;

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, 'Your cart is empty', 'CART_EMPTY');
  }

  const effectiveCoupon = couponCode || cart.appliedCouponCode || '';
  const { resolvedItems, unavailableItems, settings, appliedCoupon, pricing } =
    await calculateCartPricing({
      cartItems: cart.items,
      couponCode: effectiveCoupon,
      fulfillmentType,
      userId: req.user._id,
    });

  if (!settings.isAcceptingOrders) {
    throw new ApiError(400, 'D’VERA CAFE is currently not accepting new orders', 'CAFE_CLOSED');
  }
  if (unavailableItems.length > 0) {
    throw new ApiError(
      400,
      `Some items are unavailable: ${unavailableItems.join(', ')}`,
      'ITEMS_UNAVAILABLE'
    );
  }
  if (resolvedItems.length === 0) {
    throw new ApiError(400, 'No valid items in cart', 'CART_EMPTY');
  }
  if (pricing.subtotal < settings.minOrderAmount) {
    throw new ApiError(
      400,
      `Minimum order amount is ₹${settings.minOrderAmount}`,
      'MIN_ORDER_NOT_MET'
    );
  }

  // Resolve delivery address snapshot for DELIVERY orders
  let addressSnapshot;
  if (fulfillmentType === 'DELIVERY') {
    if (addressId) {
      const saved = req.user.addresses.id(addressId);
      if (!saved) throw new ApiError(400, 'Selected delivery address not found', 'ADDRESS_NOT_FOUND');
      addressSnapshot = {
        fullName: saved.fullName || req.user.name,
        phone: saved.phone || req.user.phone,
        street: saved.street,
        landmark: saved.landmark || '',
        city: saved.city,
        state: saved.state,
        pincode: saved.pincode,
      };
    } else if (deliveryAddress) {
      addressSnapshot = {
        fullName: deliveryAddress.fullName || req.user.name,
        phone: deliveryAddress.phone || req.user.phone,
        ...deliveryAddress,
      };
    } else {
      throw new ApiError(400, 'Delivery address is required for home delivery', 'ADDRESS_REQUIRED');
    }

    if (
      settings.serviceablePincodes?.length > 0 &&
      !settings.serviceablePincodes.includes(addressSnapshot.pincode)
    ) {
      throw new ApiError(
        400,
        `Sorry, we currently do not deliver to pincode ${addressSnapshot.pincode}`,
        'PINCODE_UNSERVICEABLE'
      );
    }
  }

  // Atomic coupon reservation for COD (for Razorpay, increment after payment verification)
  if (paymentMethod === 'COD' && appliedCoupon) {
    const filter = { _id: appliedCoupon._id, isActive: true };
    if (appliedCoupon.usageLimitGlobal > 0) {
      filter.usedCount = { $lt: appliedCoupon.usageLimitGlobal };
    }
    const updated = await Coupon.findOneAndUpdate(filter, { $inc: { usedCount: 1 } });
    if (!updated) {
      throw new ApiError(409, 'Coupon usage limit was just reached', 'COUPON_EXHAUSTED');
    }
  }

  const orderNumber = generateOrderNumber();

  // If online payment, create Razorpay order first
  let razorpayOrder = null;
  if (paymentMethod === 'RAZORPAY') {
    const rzp = getRazorpay();
    if (!rzp) {
      throw new ApiError(
        503,
        'Razorpay keys are not configured yet. Use COD or set RAZORPAY_* in server/.env.',
        'RAZORPAY_NOT_CONFIGURED'
      );
    }
    razorpayOrder = await rzp.orders.create({
      amount: pricing.amountPaise,
      currency: 'INR',
      receipt: orderNumber,
      notes: { orderNumber, userId: req.user._id.toString() },
    });
  }

  const order = await Order.create({
    orderNumber,
    user: req.user._id,
    items: resolvedItems.map(({ slug, ...rest }) => rest),
    fulfillmentType,
    ...(addressSnapshot ? { deliveryAddress: addressSnapshot } : {}),
    pricing: {
      subtotal: pricing.subtotal,
      discountAmount: pricing.discountAmount,
      couponCode: pricing.couponCode,
      taxAmount: pricing.taxAmount,
      deliveryCharge: pricing.deliveryCharge,
      grandTotal: pricing.grandTotal,
    },
    payment: {
      method: paymentMethod,
      status: 'Pending',
      ...(razorpayOrder ? { razorpayOrderId: razorpayOrder.id } : {}),
    },
    status: 'Pending',
    statusHistory: [{ status: 'Pending', changedBy: req.user._id, reason: 'Order placed' }],
    estimatedMinutes: fulfillmentType === 'PICKUP' ? 18 : 30,
    customerNote,
  });

  // Clear cart immediately for COD (for Razorpay, clear upon successful signature verification)
  if (paymentMethod === 'COD') {
    cart.items = [];
    cart.appliedCouponCode = '';
    await cart.save();
    sendOrderConfirmationEmail(req.user.email, order).catch(() => {});
  }

  return sendSuccess(res, 201, `Order ${orderNumber} created`, {
    order,
    ...(razorpayOrder
      ? {
          razorpay: {
            keyId: process.env.RAZORPAY_KEY_ID,
            orderId: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
          },
        }
      : {}),
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
  return sendSuccess(res, 200, 'Orders fetched', { orders });
});

export const getOrderByNumber = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderNumber: req.params.orderNumber })
    .populate('user', 'name email phone')
    .lean();
  if (!order) throw new ApiError(404, 'Order not found', 'ORDER_NOT_FOUND');

  const isOwner = order.user._id.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to view this order', 'FORBIDDEN');
  }
  return sendSuccess(res, 200, 'Order details fetched', { order });
});

export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    orderNumber: req.params.orderNumber,
    user: req.user._id,
  });
  if (!order) throw new ApiError(404, 'Order not found', 'ORDER_NOT_FOUND');
  if (order.status !== 'Pending') {
    throw new ApiError(
      400,
      `Orders in '${order.status}' status can no longer be cancelled`,
      'CANNOT_CANCEL'
    );
  }

  order.status = 'Cancelled';
  order.cancelledBy = req.user._id;
  order.rejectionReason = req.body.reason;
  order.statusHistory.push({
    status: 'Cancelled',
    changedBy: req.user._id,
    reason: req.body.reason,
  });
  await order.save();

  return sendSuccess(res, 200, 'Order cancelled', { order });
});

export const reorder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    orderNumber: req.params.orderNumber,
    user: req.user._id,
  });
  if (!order) throw new ApiError(404, 'Order not found', 'ORDER_NOT_FOUND');

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

  for (const item of order.items) {
    const existing = cart.items.find((i) => i.foodItem.toString() === item.foodItem.toString());
    if (existing) {
      existing.quantity = Math.min(50, existing.quantity + item.quantity);
    } else {
      cart.items.push({ foodItem: item.foodItem, quantity: item.quantity, note: item.note || '' });
    }
  }
  await cart.save();
  return sendSuccess(res, 200, 'Items added to cart for reorder', { cart });
});

// --- Admin Order Management ---
export const listOrdersAdmin = asyncHandler(async (req, res) => {
  const { status, fulfillmentType, q } = req.query;
  const filter = {};
  if (status && status !== 'All') filter.status = status;
  if (fulfillmentType) filter.fulfillmentType = fulfillmentType;
  if (q) filter.orderNumber = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };

  const orders = await Order.find(filter)
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 })
    .lean();
  return sendSuccess(res, 200, 'Admin orders fetched', { orders });
});

export const getOrderAdmin = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone').lean();
  if (!order) throw new ApiError(404, 'Order not found', 'ORDER_NOT_FOUND');
  return sendSuccess(res, 200, 'Order fetched', { order });
});

export const updateOrderStatusAdmin = asyncHandler(async (req, res) => {
  const { status: nextStatus, reason, estimatedMinutes } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found', 'ORDER_NOT_FOUND');

  if (!canTransitionOrder(order.status, nextStatus, order.fulfillmentType)) {
    throw new ApiError(
      400,
      `Invalid status transition from '${order.status}' to '${nextStatus}' for ${order.fulfillmentType}`,
      'INVALID_TRANSITION'
    );
  }

  order.status = nextStatus;
  if (estimatedMinutes !== undefined) order.estimatedMinutes = estimatedMinutes;
  if (nextStatus === 'Cancelled') {
    order.rejectionReason = reason || 'Rejected by cafe';
    order.cancelledBy = req.user._id;
  }
  if (nextStatus === 'Delivered' && order.payment.method === 'COD') {
    order.payment.status = 'Paid';
    order.payment.paidAt = new Date();
  }
  order.statusHistory.push({
    status: nextStatus,
    changedBy: req.user._id,
    reason: reason || `Updated to ${nextStatus}`,
  });
  await order.save();

  return sendSuccess(res, 200, `Order updated to ${nextStatus}`, { order });
});

export const refundOrderAdmin = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found', 'ORDER_NOT_FOUND');
  if (order.payment.method !== 'RAZORPAY' || order.payment.status !== 'Paid') {
    throw new ApiError(400, 'Only paid Razorpay orders can be refunded', 'NOT_REFUNDABLE');
  }
  const rzp = getRazorpay();
  if (!rzp) {
    throw new ApiError(503, 'Razorpay is not configured', 'RAZORPAY_NOT_CONFIGURED');
  }

  const refund = await rzp.payments.refund(order.payment.razorpayPaymentId, {
    amount: Math.round(order.pricing.grandTotal * 100),
    notes: { orderNumber: order.orderNumber },
  });

  order.payment.status = 'Refunded';
  order.payment.refundId = refund.id;
  order.statusHistory.push({
    status: order.status,
    changedBy: req.user._id,
    reason: `Refund initiated (${refund.id})`,
  });
  await order.save();

  return sendSuccess(res, 200, 'Refund initiated', { order, refund });
});
