import { Category } from '../models/Category.js';
import { FoodItem } from '../models/FoodItem.js';
import { Coupon } from '../models/Coupon.js';
import { Review } from '../models/Review.js';
import { Order } from '../models/Order.js';
import { CafeSettings } from '../models/CafeSettings.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

import { escapeRegex } from './search.controller.js';

export const getPublicSettings = asyncHandler(async (_req, res) => {
  const settings = await CafeSettings.findOne({ key: 'singleton' }).lean();
  return sendSuccess(res, 200, 'Cafe settings fetched', { settings });
});

export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1 }).lean();
  return sendSuccess(res, 200, 'Categories fetched', { categories });
});

export const getMenu = asyncHandler(async (req, res) => {
  const { category, q, diet, spicy, bestseller, featured, sort = 'featured', page, limit } = req.query;

  const filter = { isDeleted: false };
  if (category && category !== 'all') {
    if (category === 'bestsellers') filter.isBestseller = true;
    else filter.categorySlug = category.toLowerCase();
  }
  if (diet === 'veg') filter.isVeg = true;
  if (diet === 'non-veg') filter.isVeg = false;
  if (spicy === 'true') filter.spiceLevel = { $gte: 2 };
  if (bestseller === 'true') filter.isBestseller = true;
  if (featured === 'true') filter.isFeatured = true;
  if (q) {
    const safe = escapeRegex(q);
    filter.$or = [
      { name: { $regex: safe, $options: 'i' } },
      { description: { $regex: safe, $options: 'i' } },
      { categorySlug: { $regex: safe, $options: 'i' } },
      { tags: { $elemMatch: { $regex: safe, $options: 'i' } } },
    ];
  }

  let sortSpec = { isBestseller: -1, createdAt: -1 };
  if (sort === 'price-asc') sortSpec = { price: 1 };
  if (sort === 'price-desc') sortSpec = { price: -1 };
  if (sort === 'rating') sortSpec = { avgRating: -1, reviewCount: -1 };

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    FoodItem.find(filter)
      .populate('category', 'name slug shortLabel')
      .sort(sortSpec)
      .skip(skip)
      .limit(limit)
      .lean(),
    FoodItem.countDocuments(filter),
  ]);

  return sendSuccess(res, 200, 'Menu fetched', { items }, { page, limit, total });
});

export const getFoodItemBySlug = asyncHandler(async (req, res) => {
  const item = await FoodItem.findOne({ slug: req.params.slug, isDeleted: false })
    .populate('category', 'name slug shortLabel')
    .lean();
  if (!item) {
    throw new ApiError(404, 'Menu item not found', 'ITEM_NOT_FOUND');
  }
  const reviews = await Review.find({ foodItem: item._id, isHidden: false })
    .populate('user', 'name')
    .sort({ createdAt: -1 })
    .limit(15)
    .lean();
  return sendSuccess(res, 200, 'Menu item fetched', { item, reviews });
});

export const getActiveCoupons = asyncHandler(async (_req, res) => {
  const now = new Date();
  const coupons = await Coupon.find({
    isActive: true,
    isPublic: true,
    validFrom: { $lte: now },
    validUntil: { $gte: now },
  })
    .select('code title description discountType discountValue minOrderAmount maxDiscountAmount validUntil applicableFulfillment')
    .sort({ createdAt: -1 })
    .lean();
  return sendSuccess(res, 200, 'Active coupons fetched', { coupons });
});

export const getFoodReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ foodItem: req.params.foodItemId, isHidden: false })
    .populate('user', 'name')
    .sort({ createdAt: -1 })
    .lean();
  return sendSuccess(res, 200, 'Reviews fetched', { reviews });
});

export async function recomputeFoodRating(foodItemId) {
  const stats = await Review.aggregate([
    { $match: { foodItem: foodItemId, isHidden: false } },
    { $group: { _id: '$foodItem', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const avgRating = stats[0] ? Math.round(stats[0].avgRating * 10) / 10 : 4.8;
  const reviewCount = stats[0] ? stats[0].count : 0;
  await FoodItem.findByIdAndUpdate(foodItemId, { avgRating, reviewCount });
}

export const createReview = asyncHandler(async (req, res) => {
  const { foodItemId, orderId, rating, comment } = req.body;

  const order = await Order.findOne({
    _id: orderId,
    user: req.user._id,
    status: 'Delivered',
    'items.foodItem': foodItemId,
  });
  if (!order) {
    throw new ApiError(
      400,
      'You can only review dishes from your own delivered orders',
      'REVIEW_NOT_ELIGIBLE'
    );
  }

  const review = await Review.create({
    user: req.user._id,
    foodItem: foodItemId,
    order: orderId,
    rating,
    comment: comment || '',
  });

  await recomputeFoodRating(review.foodItem);
  return sendSuccess(res, 201, 'Review submitted', { review });
});
