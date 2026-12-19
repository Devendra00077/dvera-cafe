import { FoodItem } from '../models/FoodItem.js';
import { Coupon } from '../models/Coupon.js';
import { Order } from '../models/Order.js';
import { CafeSettings } from '../models/CafeSettings.js';

export async function getSettingsSnapshot() {
  const doc = await CafeSettings.findOne({ key: 'singleton' }).lean();
  return (
    doc || {
      taxPercent: 5,
      deliveryFee: 40,
      freeDeliveryAbove: 499,
      minOrderAmount: 149,
      isAcceptingOrders: true,
    }
  );
}

/**
 * Evaluates live item prices, availability, coupon rules, GST, delivery fee & grand total.
 * Client-sent prices or totals are NEVER trusted.
 */
export async function calculateCartPricing({
  cartItems = [],
  couponCode = '',
  fulfillmentType = 'DELIVERY',
  userId = null,
}) {
  const settings = await getSettingsSnapshot();
  const ids = cartItems.map((c) => c.foodItem);
  const dbItems = await FoodItem.find({ _id: { $in: ids }, isDeleted: false }).lean();
  const itemMap = new Map(dbItems.map((d) => [d._id.toString(), d]));

  const resolvedItems = [];
  const unavailableItems = [];

  for (const entry of cartItems) {
    const idStr = entry.foodItem.toString();
    const product = itemMap.get(idStr);
    if (!product || !product.isAvailable) {
      unavailableItems.push(product ? product.name : idStr);
      continue;
    }
    const unitPrice = product.discountPrice > 0 ? product.discountPrice : product.price;
    const lineTotal = unitPrice * entry.quantity;
    resolvedItems.push({
      foodItem: product._id,
      slug: product.slug,
      name: product.name,
      image: product.image?.url || '',
      isVeg: product.isVeg,
      unitPrice,
      quantity: entry.quantity,
      lineTotal,
      note: entry.note || '',
    });
  }

  const subtotal = resolvedItems.reduce((sum, i) => sum + i.lineTotal, 0);
  let discountAmount = 0;
  let appliedCoupon = null;
  let couponError = '';

  const normalizedCode = (couponCode || '').trim().toUpperCase();
  if (normalizedCode) {
    const now = new Date();
    const coupon = await Coupon.findOne({ code: normalizedCode, isActive: true }).lean();

    if (!coupon) {
      couponError = 'Invalid or inactive coupon code.';
    } else if (now < new Date(coupon.validFrom) || now > new Date(coupon.validUntil)) {
      couponError = 'This coupon has expired.';
    } else if (
      coupon.applicableFulfillment !== 'ALL' &&
      coupon.applicableFulfillment !== fulfillmentType
    ) {
      couponError = `Valid only for ${coupon.applicableFulfillment} orders.`;
    } else if (subtotal < coupon.minOrderAmount) {
      couponError = `Minimum order of ₹${coupon.minOrderAmount} required for ${coupon.code}.`;
    } else if (coupon.usageLimitGlobal > 0 && coupon.usedCount >= coupon.usageLimitGlobal) {
      couponError = 'This coupon has reached its usage limit.';
    } else {
      let perUserExceeded = false;
      if (coupon.usageLimitPerUser > 0 && userId) {
        const userUsed = await Order.countDocuments({
          user: userId,
          'pricing.couponCode': coupon.code,
          status: { $ne: 'Cancelled' },
        });
        if (userUsed >= coupon.usageLimitPerUser) {
          perUserExceeded = true;
          couponError = 'You have already used this coupon the maximum number of times.';
        }
      }

      if (!perUserExceeded) {
        if (coupon.discountType === 'PERCENT') {
          const pct = Math.round((subtotal * coupon.discountValue) / 100);
          discountAmount = coupon.maxDiscountAmount > 0 ? Math.min(pct, coupon.maxDiscountAmount) : pct;
        } else {
          discountAmount = Math.min(coupon.discountValue, subtotal);
        }
        appliedCoupon = coupon;
      }
    }
  }

  const taxable = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round((taxable * settings.taxPercent) / 100);
  const deliveryCharge =
    fulfillmentType === 'PICKUP' || subtotal === 0 || subtotal >= settings.freeDeliveryAbove
      ? 0
      : settings.deliveryFee;
  const grandTotal = taxable + taxAmount + deliveryCharge;

  return {
    resolvedItems,
    unavailableItems,
    settings,
    appliedCoupon,
    pricing: {
      subtotal,
      discountAmount,
      couponCode: appliedCoupon ? appliedCoupon.code : '',
      couponError,
      taxPercent: settings.taxPercent,
      taxAmount,
      deliveryCharge,
      grandTotal,
      amountPaise: Math.round(grandTotal * 100),
    },
  };
}
