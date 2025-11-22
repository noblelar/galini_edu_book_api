import { z } from 'zod';

export const updateUserSchema = z.object({
  firstName: z.string().min(2).optional(),
  lastName: z.string().min(2).optional(),
  phoneNumber: z.string().optional(),
  profileImageUrl: z.string().url().optional(),
});

export const listUsersSchema = z.object({
  role: z.enum(['ADMIN', 'PARENT', 'TUTOR', 'STUDENT']).optional(),
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

export const assignRoleSchema = z.object({
  roles: z.array(z.enum(['ADMIN', 'PARENT', 'TUTOR', 'STUDENT'])).min(1),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ListUsersInput = z.infer<typeof listUsersSchema>;
export type AssignRoleInput = z.infer<typeof assignRoleSchema>;
