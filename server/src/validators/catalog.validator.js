import { z } from 'zod';

export const searchQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(''),
  diet: z.enum(['all', 'veg', 'non-veg']).optional().default('all'),
  limit: z.coerce.number().int().min(1).max(24).optional().default(8),
});

export const menuQuerySchema = z.object({
  category: z.string().trim().optional(),
  q: z.string().trim().max(100).optional(),
  diet: z.enum(['all', 'veg', 'non-veg']).optional(),
  spicy: z.enum(['true', 'false']).optional(),
  bestseller: z.enum(['true', 'false']).optional(),
  featured: z.enum(['true', 'false']).optional(),
  sort: z.enum(['featured', 'price-asc', 'price-desc', 'rating']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(120),
});

export const categoryBodySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/).optional(),
  shortLabel: z.string().trim().max(30).optional(),
  icon: z.string().trim().max(40).optional(),
  description: z.string().trim().max(220).optional(),
  image: z.object({ url: z.string(), publicId: z.string().optional() }).optional(),
  displayOrder: z.coerce.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

export const foodItemBodySchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().trim().min(2).max(160),
  fullDescription: z.string().trim().max(600).optional(),
  categorySlug: z.string().trim().min(2).max(80),
  price: z.coerce.number().min(1),
  discountPrice: z.coerce.number().min(0).optional(),
  image: z.object({ url: z.string().min(1), publicId: z.string().optional() }),
  isVeg: z.boolean().default(true),
  tags: z.array(z.string().trim().max(30)).max(8).optional(),
  spiceLevel: z.coerce.number().int().min(0).max(3).optional(),
  prepTimeMins: z.coerce.number().int().min(1).max(120).optional(),
  isAvailable: z.boolean().optional(),
  isBestseller: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
});

export const availabilitySchema = z.object({
  isAvailable: z.boolean(),
});

export const tableBodySchema = z.object({
  tableNumber: z.string().trim().min(1).max(12).toUpperCase(),
  name: z.string().trim().min(2).max(80),
  minCapacity: z.coerce.number().int().min(1).max(20).default(1),
  maxCapacity: z.coerce.number().int().min(1).max(20),
  zone: z.enum(['Indoor', 'Outdoor', 'Window', 'Rooftop']).default('Indoor'),
  isActive: z.boolean().optional(),
  notes: z.string().trim().max(200).optional(),
});

export const couponBodySchema = z.object({
  code: z.string().trim().min(3).max(24).toUpperCase(),
  title: z.string().trim().min(2).max(80),
  description: z.string().trim().min(2).max(240),
  discountType: z.enum(['PERCENT', 'FLAT']),
  discountValue: z.coerce.number().min(1),
  minOrderAmount: z.coerce.number().min(0).default(0),
  maxDiscountAmount: z.coerce.number().min(0).default(0),
  validFrom: z.coerce.date().optional(),
  validUntil: z.coerce.date(),
  usageLimitGlobal: z.coerce.number().int().min(0).default(0),
  usageLimitPerUser: z.coerce.number().int().min(0).default(0),
  applicableFulfillment: z.enum(['ALL', 'DELIVERY', 'PICKUP']).default('ALL'),
  isActive: z.boolean().optional(),
  isPublic: z.boolean().optional(),
});

export const settingsBodySchema = z.object({
  name: z.string().trim().min(1).max(40).optional(),
  suffix: z.string().trim().max(40).optional(),
  tagline: z.string().trim().max(120).optional(),
  address: z.string().trim().max(240).optional(),
  shortAddress: z.string().trim().max(80).optional(),
  phone: z.string().trim().max(25).optional(),
  email: z.string().trim().email().optional(),
  hours: z.string().trim().max(120).optional(),
  isAcceptingOrders: z.boolean().optional(),
  taxPercent: z.coerce.number().min(0).max(28).optional(),
  deliveryFee: z.coerce.number().min(0).optional(),
  freeDeliveryAbove: z.coerce.number().min(0).optional(),
  minOrderAmount: z.coerce.number().min(0).optional(),
  isPureVeg: z.boolean().optional(),
  autoApproveReservations: z.boolean().optional(),
  reservationDurationMins: z.coerce.number().int().min(30).max(240).optional(),
  maxAdvanceBookingDays: z.coerce.number().int().min(1).max(90).optional(),
  cancelCutoffMins: z.coerce.number().int().min(0).optional(),
  serviceablePincodes: z.array(z.string().trim()).optional(),
});

export const reviewBodySchema = z.object({
  foodItemId: z.string().trim().min(1),
  orderId: z.string().trim().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(500).optional(),
});
