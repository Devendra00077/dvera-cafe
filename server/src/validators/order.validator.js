import { z } from 'zod';
import { ORDER_STATUSES } from '../utils/orderStateMachine.js';

export const addCartItemSchema = z.object({
  foodItemId: z.string().trim().min(1),
  quantity: z.coerce.number().int().min(1).max(50).default(1),
  note: z.string().trim().max(200).optional(),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(0).max(50),
  note: z.string().trim().max(200).optional(),
});

export const mergeCartSchema = z.object({
  items: z
    .array(
      z.object({
        foodItemId: z.string().trim().min(1),
        quantity: z.coerce.number().int().min(1).max(50),
        note: z.string().trim().max(200).optional(),
      })
    )
    .max(100),
});

export const validateCouponSchema = z.object({
  code: z.string().trim().min(1).max(24),
  fulfillmentType: z.enum(['DELIVERY', 'PICKUP']).default('DELIVERY'),
});

export const createOrderSchema = z.object({
  fulfillmentType: z.enum(['DELIVERY', 'PICKUP']),
  paymentMethod: z.enum(['RAZORPAY', 'COD']),
  couponCode: z.string().trim().max(24).optional().default(''),
  customerNote: z.string().trim().max(250).optional().default(''),
  addressId: z.string().trim().optional(),
  deliveryAddress: z
    .object({
      fullName: z.string().trim().min(2).max(80).optional(),
      phone: z.string().trim().min(8).max(20).optional(),
      street: z.string().trim().min(3).max(200),
      landmark: z.string().trim().max(120).optional(),
      city: z.string().trim().min(2).max(60).default('Indore'),
      state: z.string().trim().max(60).default('Madhya Pradesh'),
      pincode: z.string().trim().min(4).max(10),
    })
    .optional(),
});

export const verifyRazorpaySchema = z.object({
  orderNumber: z.string().trim().min(3),
  razorpay_order_id: z.string().trim().min(3),
  razorpay_payment_id: z.string().trim().min(3),
  razorpay_signature: z.string().trim().min(10),
});

export const cancelOrderSchema = z.object({
  reason: z.string().trim().max(240).optional().default('Cancelled by customer'),
});

export const adminOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  reason: z.string().trim().max(240).optional().default(''),
  estimatedMinutes: z.coerce.number().int().min(0).max(180).optional(),
});
