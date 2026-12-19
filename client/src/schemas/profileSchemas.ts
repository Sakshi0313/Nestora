// profileSchemas.ts — Zod schemas for profile and onboarding forms

import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.').max(100),
  phone: z
    .string()
    .regex(/^[0-9+\-\s()]{7,20}$/, 'Please enter a valid phone number.')
    .optional()
    .or(z.literal('')),

  profile: z.object({
    age: z.coerce.number().int().min(16).max(100).optional().or(z.literal('')),
    occupation: z.string().max(100).optional().or(z.literal('')),
    college: z.string().max(150).optional().or(z.literal('')),
    company: z.string().max(150).optional().or(z.literal('')),
    bio: z.string().max(500, 'Bio cannot exceed 500 characters.').optional().or(z.literal('')),
    city: z.string().max(100).optional().or(z.literal('')),
    minBudget: z.coerce.number().min(0).optional().or(z.literal('')),
    maxBudget: z.coerce.number().min(0).optional().or(z.literal('')),
    foodPreference: z
      .enum(['vegetarian', 'non-vegetarian', 'vegan', 'no-preference'])
      .optional(),
    smokingPreference: z
      .enum(['non-smoker', 'smoker', 'no-preference'])
      .optional(),
    cleanlinessPreference: z
      .enum(['very-clean', 'moderately-clean', 'relaxed', 'no-preference'])
      .optional(),
    sleepSchedule: z
      .enum(['early-bird', 'night-owl', 'flexible', 'no-preference'])
      .optional(),
    workSchedule: z
      .enum(['work-from-home', 'office', 'hybrid', 'student', 'no-preference'])
      .optional(),
    preferredRoommateGender: z
      .enum(['male', 'female', 'no-preference'])
      .optional(),
  }).optional(),
});

export type ProfileFormData = z.infer<typeof profileSchema>;
