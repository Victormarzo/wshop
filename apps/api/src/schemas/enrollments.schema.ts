import { z } from 'zod';

export const enrollmentSchema = z.object({
  activityId: z.number().int().positive(),
});

export const enrollmentIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type EnrollmentBody = z.infer<typeof enrollmentSchema>;
export type EnrollmentIdParam = z.infer<typeof enrollmentIdParamSchema>;
