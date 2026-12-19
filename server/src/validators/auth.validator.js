import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120).toLowerCase(),
  phone: z.string().trim().min(8).max(20),
  password: z.string().min(6).max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

export const resetPasswordSchema = z.object({
  password: z.string().min(6).max(100),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().min(8).max(20).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6).max(100),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default('Home'),
  fullName: z.string().trim().max(80).optional(),
  phone: z.string().trim().max(20).optional(),
  street: z.string().trim().min(3).max(200),
  landmark: z.string().trim().max(120).optional(),
  city: z.string().trim().min(2).max(60).default('Indore'),
  state: z.string().trim().max(60).default('Madhya Pradesh'),
  pincode: z.string().trim().min(4).max(10),
  isDefault: z.boolean().optional(),
});
