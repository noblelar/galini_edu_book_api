import { z } from 'zod';

export const updateTutorSchema = z.object({
  bio: z.string().optional(),
  qualifications: z.string().optional(),
  experience: z.string().optional(),
});

export const addTutorSubjectSchema = z.object({
  subject: z.string().min(2),
  level: z.string().optional(),
  hourlyRate: z.number().min(0).max(999),
});

export const updateAvailabilitySchema = z.object({
  dayOfWeek: z.number().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  isAvailable: z.boolean().default(true),
});

export const verifyTutorSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED', 'PENDING']),
  reason: z.string().optional(),
});

export type UpdateTutorInput = z.infer<typeof updateTutorSchema>;
export type AddTutorSubjectInput = z.infer<typeof addTutorSubjectSchema>;
export type UpdateAvailabilityInput = z.infer<typeof updateAvailabilitySchema>;
export type VerifyTutorInput = z.infer<typeof verifyTutorSchema>;
