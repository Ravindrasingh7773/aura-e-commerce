import { z } from 'zod';

export const signupSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
  firstName: z.string().min(1, { message: 'First name is required' }),
  lastName: z.string().min(1, { message: 'Last name is required' }),
  phone: z.string().optional(),
  referralCode: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(1, { message: 'Password is required' }),
});

export const addressSchema = z.object({
  name: z.string().min(1, { message: 'Address label is required (e.g. Home, Work)' }),
  firstName: z.string().min(1, { message: 'First name is required' }),
  lastName: z.string().min(1, { message: 'Last name is required' }),
  street: z.string().min(1, { message: 'Street address is required' }),
  city: z.string().min(1, { message: 'City is required' }),
  state: z.string().min(1, { message: 'State/Province is required' }),
  postalCode: z.string().min(1, { message: 'Postal/ZIP code is required' }),
  country: z.string().min(1, { message: 'Country is required' }),
  phone: z.string().min(1, { message: 'Phone number is required' }),
  isDefault: z.boolean().default(false),
});

export const checkoutSchema = z.object({
  shippingAddressId: z.string().uuid({ message: 'Invalid shipping address ID' }),
  billingAddressId: z.string().uuid({ message: 'Invalid billing address ID' }),
  couponCode: z.string().optional(),
  useWallet: z.boolean().default(false),
  paymentMethod: z.enum(['CREDIT_CARD', 'CASH_ON_DELIVERY', 'WALLET']),
});

export const reviewSchema = z.object({
  rating: z.number().min(1).max(5, { message: 'Rating must be between 1 and 5' }),
  comment: z.string().min(5, { message: 'Review comment must be at least 5 characters long' }),
});

export type TSignupInput = z.infer<typeof signupSchema>;
export type TLoginInput = z.infer<typeof loginSchema>;
export type TAddressInput = z.infer<typeof addressSchema>;
export type TCheckoutInput = z.infer<typeof checkoutSchema>;
export type TReviewInput = z.infer<typeof reviewSchema>;
