import { Cart } from '../models/Cart.js';
import { FoodItem } from '../models/FoodItem.js';
import { calculateCartPricing } from '../services/pricing.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
}

async function buildCartResponse(cart, userId, fulfillmentType = 'DELIVERY') {
  const result = await calculateCartPricing({
    cartItems: cart.items,
    couponCode: cart.appliedCouponCode,
    fulfillmentType,
    userId,
  });
  return {
    items: result.resolvedItems,
    unavailableItems: result.unavailableItems,
    pricing: result.pricing,
  };
}

export const getCart = asyncHandler(async (req, res) => {
  const fulfillmentType = req.query.fulfillmentType === 'PICKUP' ? 'PICKUP' : 'DELIVERY';
  const cart = await getOrCreateCart(req.user._id);
  const payload = await buildCartResponse(cart, req.user._id, fulfillmentType);
  return sendSuccess(res, 200, 'Cart fetched', payload);
});

export const addCartItem = asyncHandler(async (req, res) => {
  const { foodItemId, quantity, note = '' } = req.body;
  const item = await FoodItem.findOne({ _id: foodItemId, isDeleted: false });
  if (!item || !item.isAvailable) {
    throw new ApiError(400, 'This dish is currently unavailable', 'ITEM_UNAVAILABLE');
  }

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find((i) => i.foodItem.toString() === foodItemId);
  if (existing) {
    existing.quantity = Math.min(50, existing.quantity + quantity);
    if (note) existing.note = note;
  } else {
    cart.items.push({ foodItem: item._id, quantity, note });
  }
  await cart.save();

  const payload = await buildCartResponse(cart, req.user._id);
  return sendSuccess(res, 200, `${item.name} added to cart`, payload);
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { foodItemId } = req.params;
  const { quantity, note } = req.body;
  const cart = await getOrCreateCart(req.user._id);

  const idx = cart.items.findIndex((i) => i.foodItem.toString() === foodItemId);
  if (idx === -1) {
    throw new ApiError(404, 'Item not found in cart', 'CART_ITEM_NOT_FOUND');
  }

  if (quantity === 0) {
    cart.items.splice(idx, 1);
  } else {
    cart.items[idx].quantity = quantity;
    if (note !== undefined) cart.items[idx].note = note;
  }
  await cart.save();

  const payload = await buildCartResponse(cart, req.user._id);
  return sendSuccess(res, 200, 'Cart updated', payload);
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter((i) => i.foodItem.toString() !== req.params.foodItemId);
  await cart.save();

  const payload = await buildCartResponse(cart, req.user._id);
  return sendSuccess(res, 200, 'Item removed from cart', payload);
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  cart.appliedCouponCode = '';
  await cart.save();
  return sendSuccess(res, 200, 'Cart cleared', { items: [], unavailableItems: [], pricing: null });
});

export const mergeCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  for (const entry of req.body.items) {
    const product = await FoodItem.findOne({ _id: entry.foodItemId, isDeleted: false, isAvailable: true });
    if (!product) continue;
    const existing = cart.items.find((i) => i.foodItem.toString() === entry.foodItemId);
    if (existing) {
      existing.quantity = Math.min(50, existing.quantity + entry.quantity);
    } else {
      cart.items.push({
        foodItem: product._id,
        quantity: entry.quantity,
        note: entry.note || '',
      });
    }
  }
  await cart.save();

  const payload = await buildCartResponse(cart, req.user._id);
  return sendSuccess(res, 200, 'Cart merged', payload);
});

export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, fulfillmentType } = req.body;
  const cart = await getOrCreateCart(req.user._id);

  const result = await calculateCartPricing({
    cartItems: cart.items,
    couponCode: code,
    fulfillmentType,
    userId: req.user._id,
  });

  if (result.pricing.couponError) {
    throw new ApiError(400, result.pricing.couponError, 'COUPON_INVALID');
  }

  cart.appliedCouponCode = result.pricing.couponCode;
  await cart.save();

  return sendSuccess(res, 200, `Coupon ${result.pricing.couponCode} applied`, {
    pricing: result.pricing,
  });
});
