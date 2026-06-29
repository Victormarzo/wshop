import { z } from 'zod';

export const enrollmentSchema = z.object({
  activityId: z.number().int().positive(),
});

export type EnrollmentBody = z.infer<typeof enrollmentSchema>;
