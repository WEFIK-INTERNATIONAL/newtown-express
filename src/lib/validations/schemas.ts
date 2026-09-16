import { z } from 'zod';

export const orderCancellationSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(150, 'Reason cannot exceed 150 characters'),
});

export type OrderCancellationFormData = z.infer<typeof orderCancellationSchema>;

export const stockPriceSchema = z.object({
  price: z
    .number()
    .min(0, 'Price cannot be negative')
    .max(10000, 'Price exceeds maximum allowed limit (₹10,000)'),
});

export type StockPriceFormData = z.infer<typeof stockPriceSchema>;

export const authEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
});

export type AuthEmailFormData = z.infer<typeof authEmailSchema>;

export const userProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, 'Display name cannot be empty')
    .max(60, 'Display name cannot exceed 60 characters'),
  seatCode: z
    .string()
    .trim()
    .max(20, 'Desk code cannot exceed 20 characters')
    .optional()
    .nullable(),
});

export type UserProfileFormData = z.infer<typeof userProfileSchema>;

export const addonOptionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Option name is required')
    .max(50, 'Option name cannot exceed 50 characters'),
  priceDelta: z
    .number()
    .refine((val) => !isNaN(val) && isFinite(val), 'Price delta must be a valid number'),
  calorieDelta: z.number().optional().nullable(),
});

export type AddonOptionFormData = z.infer<typeof addonOptionSchema>;

export const addonGroupSchema = z.object({
  groupName: z
    .string()
    .trim()
    .min(1, 'Group name is required')
    .max(50, 'Group name cannot exceed 50 characters'),
  required: z.boolean(),
  multiSelect: z.boolean(),
  options: z
    .array(addonOptionSchema)
    .min(1, 'At least one option is required in each addon group'),
});

export type AddonGroupFormData = z.infer<typeof addonGroupSchema>;

export const menuItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name cannot exceed 80 characters'),
  price: z
    .number()
    .positive('Price must be greater than 0')
    .refine(
      (val) => Number(val.toFixed(2)) === val || /^\d+(\.\d{1,2})?$/.test(String(val)),
      'Price cannot have more than 2 decimal places'
    ),
  category: z
    .string()
    .trim()
    .min(1, 'Category is required')
    .max(40, 'Category cannot exceed 40 characters'),
  description: z
    .string()
    .trim()
    .max(300, 'Description cannot exceed 300 characters'),
  imageUrl: z.string().trim(),
  calories: z
    .number()
    .min(0, 'Calories cannot be negative')
    .optional()
    .nullable(),
  healthTag: z.enum(['light', 'balanced', 'indulgent']),
  isAvailable: z.boolean(),
  addonGroups: z.array(addonGroupSchema),
});

export type MenuItemFormData = z.infer<typeof menuItemSchema>;
