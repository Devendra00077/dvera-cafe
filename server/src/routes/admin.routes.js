import { Router } from 'express';
import * as adminCtrl from '../controllers/adminCatalog.controller.js';
import * as orderCtrl from '../controllers/order.controller.js';
import * as resCtrl from '../controllers/reservation.controller.js';
import * as reportCtrl from '../controllers/report.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { uploadSingleImage } from '../middlewares/upload.middleware.js';
import { adminOrderStatusSchema } from '../validators/order.validator.js';
import {
  adminReservationStatusSchema,
  reportQuerySchema,
} from '../validators/reservation.validator.js';
import {
  categoryBodySchema,
  foodItemBodySchema,
  availabilitySchema,
  tableBodySchema,
  couponBodySchema,
  settingsBodySchema,
} from '../validators/catalog.validator.js';

const router = Router();

// Every admin route requires valid JWT + admin role
router.use(requireAuth, requireRole('admin'));

router.get('/dashboard/stats', adminCtrl.getDashboardStats);

// Cloudinary Uploads
router.post('/uploads/image', uploadSingleImage, adminCtrl.uploadImage);
router.delete('/uploads/:publicId(*)', adminCtrl.deleteImage);

// Categories
router.get('/categories', adminCtrl.listCategoriesAdmin);
router.post('/categories', validate(categoryBodySchema), adminCtrl.createCategory);
router.patch('/categories/:id', validate(categoryBodySchema.partial()), adminCtrl.updateCategory);
router.delete('/categories/:id', adminCtrl.deleteCategory);

// Food Items
router.get('/food-items', adminCtrl.listFoodItemsAdmin);
router.post('/food-items', validate(foodItemBodySchema), adminCtrl.createFoodItem);
router.patch('/food-items/:id', validate(foodItemBodySchema.partial()), adminCtrl.updateFoodItem);
router.patch('/food-items/:id/availability', validate(availabilitySchema), adminCtrl.toggleFoodAvailability);
router.delete('/food-items/:id', adminCtrl.deleteFoodItem);

// Tables
router.get('/tables', adminCtrl.listTablesAdmin);
router.post('/tables', validate(tableBodySchema), adminCtrl.createTable);
router.patch('/tables/:id', validate(tableBodySchema.partial()), adminCtrl.updateTable);
router.delete('/tables/:id', adminCtrl.deleteTable);

// Coupons
router.get('/coupons', adminCtrl.listCouponsAdmin);
router.post('/coupons', validate(couponBodySchema), adminCtrl.createCoupon);
router.patch('/coupons/:id', validate(couponBodySchema.partial()), adminCtrl.updateCoupon);
router.delete('/coupons/:id', adminCtrl.deleteCoupon);

// Customers
router.get('/customers', adminCtrl.listCustomers);
router.patch('/customers/:id/block', adminCtrl.toggleBlockCustomer);

// Reviews
router.get('/reviews', adminCtrl.listReviewsAdmin);
router.patch('/reviews/:id/visibility', adminCtrl.toggleReviewVisibility);
router.delete('/reviews/:id', adminCtrl.deleteReview);

// Orders
router.get('/orders', orderCtrl.listOrdersAdmin);
router.get('/orders/:id', orderCtrl.getOrderAdmin);
router.patch('/orders/:id/status', validate(adminOrderStatusSchema), orderCtrl.updateOrderStatusAdmin);
router.post('/orders/:id/refund', orderCtrl.refundOrderAdmin);

// Reservations & Floor View
router.get('/reservations', resCtrl.listReservationsAdmin);
router.patch(
  '/reservations/:id/status',
  validate(adminReservationStatusSchema),
  resCtrl.updateReservationStatusAdmin
);
router.get('/tables/status', resCtrl.getTableFloorStatusAdmin);

// Reports & CSV Export
router.get('/reports/sales', validate(reportQuerySchema, 'query'), reportCtrl.getSalesReport);
router.get('/reports/export', validate(reportQuerySchema, 'query'), reportCtrl.exportSalesCsv);

// Settings
router.get('/settings', adminCtrl.getSettingsAdmin);
router.patch('/settings', validate(settingsBodySchema), adminCtrl.updateSettingsAdmin);

export default router;
