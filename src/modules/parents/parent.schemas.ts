import { z } from 'zod';

export const updateParentSchema = z.object({
  numberOfChildren: z.number().min(0).optional(),
  billingAddress: z.string().optional(),
  billingCity: z.string().optional(),
  billingPostalCode: z.string().optional(),
  billingCountry: z.string().optional(),
});

export const createStudentSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  yearGroup: z.number().int().min(1).max(13).optional(),
  schoolName: z.string().optional(),
  subjects: z.array(z.string()).optional(),
  learningObjectives: z.string().optional(),
});

export type UpdateParentInput = z.infer<typeof updateParentSchema>;
export type CreateStudentInput = z.infer<typeof createStudentSchema>;
