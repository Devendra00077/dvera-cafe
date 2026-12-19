import { z } from 'zod';

export const availabilityQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  session: z.enum(['LUNCH', 'DINNER']),
  guests: z.coerce.number().int().min(1).max(20).default(2),
  slotStart: z.string().regex(/^\d{2}:\d{2}$/).optional(),
});

export const createReservationSchema = z.object({
  tableId: z.string().trim().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  session: z.enum(['LUNCH', 'DINNER']),
  slotStart: z.string().regex(/^\d{2}:\d{2}$/, 'slotStart must be HH:mm'),
  guests: z.coerce.number().int().min(1).max(20),
  guestName: z.string().trim().min(2).max(80).optional(),
  guestPhone: z.string().trim().min(8).max(20).optional(),
  specialRequests: z.string().trim().max(300).optional().default(''),
});

export const cancelReservationSchema = z.object({
  reason: z.string().trim().max(240).optional().default('Cancelled by guest'),
});

export const adminReservationStatusSchema = z.object({
  status: z.enum(['Pending', 'Confirmed', 'Completed', 'Cancelled']),
  note: z.string().trim().max(240).optional().default(''),
});

export const reportQuerySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});
