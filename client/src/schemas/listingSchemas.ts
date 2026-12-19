import { z } from 'zod';

export const listingSchema = z.object({
  title: z.string().min(10, 'Title must be at least 10 characters.').max(150),
  description: z.string().min(20, 'Description must be at least 20 characters.').max(2000),
  listingType: z.enum(['private-room', 'shared-room', 'entire-flat'], {
    errorMap: () => ({ message: 'Please select a listing type.' }),
  }),
  propertyType: z.enum(['apartment', 'flat', 'pg', 'hostel', 'house'], {
    errorMap: () => ({ message: 'Please select a property type.' }),
  }),
  location: z.object({
    city: z.string().min(1, 'City is required.').max(100),
    locality: z.string().max(100).optional().or(z.literal('')),
    address: z.string().max(300).optional().or(z.literal('')),
    pincode: z.string().max(10).optional().or(z.literal('')),
  }),
  monthlyRent: z.coerce.number().min(100, 'Monthly rent must be at least ₹100.'),
  deposit: z.coerce.number().min(0).optional(),
  availableFrom: z.string().min(1, 'Availability date is required.'),
  totalOccupants: z.coerce.number().int().min(1).max(20),
  currentOccupants: z.coerce.number().int().min(0).optional(),
  amenities: z.array(z.string()).optional(),
  isEmergency: z.boolean().optional(),
});

export type ListingFormData = z.infer<typeof listingSchema>;
