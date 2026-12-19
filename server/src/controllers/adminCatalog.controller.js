import { Category } from '../models/Category.js';
import { FoodItem } from '../models/FoodItem.js';
import { Table } from '../models/Table.js';
import { Coupon } from '../models/Coupon.js';
import { Review } from '../models/Review.js';
import { User } from '../models/User.js';
import { Order } from '../models/Order.js';
import { Reservation } from '../models/Reservation.js';
import { CafeSettings } from '../models/CafeSettings.js';
import { uploadImageBuffer, deleteCloudinaryAsset } from '../config/cloudinary.js';
import { recomputeFoodRating } from './menu.controller.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

const toSlug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

// --- Dashboard Overview ---
export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [totalOrders, pendingOrders, totalCustomers, totalMenuItems, availableItems, activeReservations, revenueAgg] =
    await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: 'Pending' }),
      User.countDocuments({ role: 'customer' }),
      FoodItem.countDocuments({ isDeleted: false }),
      FoodItem.countDocuments({ isDeleted: false, isAvailable: true }),
      Reservation.countDocuments({ status: { $in: ['Pending', 'Confirmed'] } }),
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, total: { $sum: '$pricing.grandTotal' } } },
      ]),
    ]);

  return sendSuccess(res, 200, 'Dashboard stats fetched', {
    totalRevenue: revenueAgg[0]?.total || 0,
    totalOrders,
    pendingOrders,
    totalCustomers,
    totalMenuItems,
    availableItems,
    activeReservations,
  });
});

// --- Image Uploads (Cloudinary) ---
export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'No image file provided (field name: image)', 'FILE_MISSING');
  }
  const uploaded = await uploadImageBuffer(req.file.buffer, 'dvera-cafe/menu');
  if (!uploaded) {
    throw new ApiError(
      503,
      'Cloudinary is not configured yet. Set CLOUDINARY_* variables in server/.env.',
      'CLOUDINARY_NOT_CONFIGURED'
    );
  }
  return sendSuccess(res, 201, 'Image uploaded', uploaded);
});

export const deleteImage = asyncHandler(async (req, res) => {
  await deleteCloudinaryAsset(decodeURIComponent(req.params.publicId));
  return sendSuccess(res, 200, 'Image deleted');
});

// --- Categories CRUD ---
export const listCategoriesAdmin = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ displayOrder: 1 }).lean();
  return sendSuccess(res, 200, 'Categories fetched', { categories });
});

export const createCategory = asyncHandler(async (req, res) => {
  const slug = req.body.slug || toSlug(req.body.name);
  const category = await Category.create({ ...req.body, slug });
  return sendSuccess(res, 201, 'Category created', { category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) throw new ApiError(404, 'Category not found', 'CATEGORY_NOT_FOUND');
  return sendSuccess(res, 200, 'Category updated', { category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const count = await FoodItem.countDocuments({ category: req.params.id, isDeleted: false });
  if (count > 0) {
    throw new ApiError(400, `Cannot delete category with ${count} active dishes`, 'CATEGORY_IN_USE');
  }
  const deleted = await Category.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Category not found', 'CATEGORY_NOT_FOUND');
  return sendSuccess(res, 200, 'Category deleted');
});

// --- Food Items CRUD ---
export const listFoodItemsAdmin = asyncHandler(async (_req, res) => {
  const items = await FoodItem.find({ isDeleted: false })
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .lean();
  return sendSuccess(res, 200, 'Menu items fetched', { items });
});

export const createFoodItem = asyncHandler(async (req, res) => {
  const cat = await Category.findOne({ slug: req.body.categorySlug.toLowerCase() });
  if (!cat) {
    throw new ApiError(400, `Unknown category: ${req.body.categorySlug}`, 'INVALID_CATEGORY');
  }
  const slug = req.body.slug || `${toSlug(req.body.name)}-${Date.now().toString(36)}`;
  const item = await FoodItem.create({
    ...req.body,
    slug,
    category: cat._id,
    categorySlug: cat.slug,
  });
  return sendSuccess(res, 201, 'Menu item created', { item });
});

export const updateFoodItem = asyncHandler(async (req, res) => {
  const item = await FoodItem.findOne({ _id: req.params.id, isDeleted: false });
  if (!item) throw new ApiError(404, 'Menu item not found', 'ITEM_NOT_FOUND');

  if (req.body.categorySlug) {
    const cat = await Category.findOne({ slug: req.body.categorySlug.toLowerCase() });
    if (!cat) throw new ApiError(400, `Unknown category: ${req.body.categorySlug}`, 'INVALID_CATEGORY');
    item.category = cat._id;
    item.categorySlug = cat.slug;
  }

  // Cleanup old Cloudinary image if replaced
  if (req.body.image?.publicId && item.image?.publicId && req.body.image.publicId !== item.image.publicId) {
    await deleteCloudinaryAsset(item.image.publicId);
  }

  Object.assign(item, req.body);
  await item.save();
  return sendSuccess(res, 200, 'Menu item updated', { item });
});

export const toggleFoodAvailability = asyncHandler(async (req, res) => {
  const item = await FoodItem.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isAvailable: req.body.isAvailable },
    { new: true }
  );
  if (!item) throw new ApiError(404, 'Menu item not found', 'ITEM_NOT_FOUND');
  return sendSuccess(res, 200, 'Availability updated', { item });
});

export const deleteFoodItem = asyncHandler(async (req, res) => {
  // Soft delete preserves historical order references
  const item = await FoodItem.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, isAvailable: false },
    { new: true }
  );
  if (!item) throw new ApiError(404, 'Menu item not found', 'ITEM_NOT_FOUND');
  return sendSuccess(res, 200, 'Menu item deleted');
});

// --- Tables CRUD ---
export const listTablesAdmin = asyncHandler(async (_req, res) => {
  const tables = await Table.find().sort({ tableNumber: 1 }).lean();
  return sendSuccess(res, 200, 'Tables fetched', { tables });
});

export const createTable = asyncHandler(async (req, res) => {
  if (req.body.minCapacity > req.body.maxCapacity) {
    throw new ApiError(400, 'minCapacity cannot exceed maxCapacity', 'INVALID_CAPACITY');
  }
  const table = await Table.create(req.body);
  return sendSuccess(res, 201, 'Table created', { table });
});

export const updateTable = asyncHandler(async (req, res) => {
  const table = await Table.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!table) throw new ApiError(404, 'Table not found', 'TABLE_NOT_FOUND');
  return sendSuccess(res, 200, 'Table updated', { table });
});

export const deleteTable = asyncHandler(async (req, res) => {
  const activeCount = await Reservation.countDocuments({
    table: req.params.id,
    status: { $in: ['Pending', 'Confirmed'] },
  });
  if (activeCount > 0) {
    throw new ApiError(400, `Cannot delete table with ${activeCount} active reservations`, 'TABLE_IN_USE');
  }
  const deleted = await Table.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Table not found', 'TABLE_NOT_FOUND');
  return sendSuccess(res, 200, 'Table deleted');
});

// --- Coupons CRUD ---
export const listCouponsAdmin = asyncHandler(async (_req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
  return sendSuccess(res, 200, 'Coupons fetched', { coupons });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  return sendSuccess(res, 201, 'Coupon created', { coupon });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!coupon) throw new ApiError(404, 'Coupon not found', 'COUPON_NOT_FOUND');
  return sendSuccess(res, 200, 'Coupon updated', { coupon });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const deleted = await Coupon.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Coupon not found', 'COUPON_NOT_FOUND');
  return sendSuccess(res, 200, 'Coupon deleted');
});

// --- Customers ---
export const listCustomers = asyncHandler(async (_req, res) => {
  const customers = await User.find({ role: 'customer' })
    .select('name email phone isBlocked createdAt')
    .sort({ createdAt: -1 })
    .lean();
  return sendSuccess(res, 200, 'Customers fetched', { customers });
});

export const toggleBlockCustomer = asyncHandler(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' });
  if (!customer) throw new ApiError(404, 'Customer not found', 'CUSTOMER_NOT_FOUND');
  customer.isBlocked = !customer.isBlocked;
  await customer.save();
  return sendSuccess(res, 200, customer.isBlocked ? 'Customer blocked' : 'Customer unblocked', {
    customer,
  });
});

// --- Reviews Moderation ---
export const listReviewsAdmin = asyncHandler(async (_req, res) => {
  const reviews = await Review.find()
    .populate('user', 'name email')
    .populate('foodItem', 'name slug')
    .sort({ createdAt: -1 })
    .lean();
  return sendSuccess(res, 200, 'Reviews fetched', { reviews });
});

export const toggleReviewVisibility = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found', 'REVIEW_NOT_FOUND');
  review.isHidden = !review.isHidden;
  await review.save();
  await recomputeFoodRating(review.foodItem);
  return sendSuccess(res, 200, 'Review visibility updated', { review });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found', 'REVIEW_NOT_FOUND');
  await recomputeFoodRating(review.foodItem);
  return sendSuccess(res, 200, 'Review deleted');
});

// --- Settings ---
export const getSettingsAdmin = asyncHandler(async (_req, res) => {
  const settings = await CafeSettings.findOne({ key: 'singleton' }).lean();
  return sendSuccess(res, 200, 'Settings fetched', { settings });
});

export const updateSettingsAdmin = asyncHandler(async (req, res) => {
  const settings = await CafeSettings.findOneAndUpdate(
    { key: 'singleton' },
    { $set: req.body },
    { new: true, upsert: true, runValidators: true }
  );
  return sendSuccess(res, 200, 'Cafe settings updated', { settings });
});
