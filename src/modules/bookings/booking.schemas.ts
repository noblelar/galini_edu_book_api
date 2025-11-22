import { z } from 'zod';

export const createBookingSchema = z.object({
  type: z.enum(['ONE_TO_ONE', 'GROUP']).default('ONE_TO_ONE'),
  tutorId: z.string(),
  studentIds: z.array(z.string()).optional(),
  subject: z.string().min(2),
  topic: z.string().optional(),
  level: z.string().optional(),
  startTime: z.string().datetime(),
  duration: z.number().default(120),
  location: z.string().optional(),
  meetingLink: z.string().optional(),
  notes: z.string().optional(),
  specialRequirements: z.string().optional(),
  parentEmail: z.string().email().optional(),
});

export const updateBookingSchema = z.object({
  startTime: z.string().datetime().optional(),
  duration: z.number().optional(),
  location: z.string().optional(),
  meetingLink: z.string().optional(),
  notes: z.string().optional(),
  topic: z.string().optional(),
});

export const cancelBookingSchema = z.object({
  reason: z.string().optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type UpdateBookingInput = z.infer<typeof updateBookingSchema>;
export type CancelBookingInput = z.infer<typeof cancelBookingSchema>;
