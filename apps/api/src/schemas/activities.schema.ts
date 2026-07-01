import { ActivityType } from '@prisma/client';
import { z } from 'zod';

export const activityIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const createActivitySchema = z.object({
  eventId: z.number().int().positive(),
  title: z.string().min(1),
  description: z.string().min(1),
  type: z.nativeEnum(ActivityType),
  capacity: z.number().int().positive(),
  startTime: z.coerce.date(),
  endTime: z.coerce.date(),
  location: z.string().min(1),
});

export const updateActivitySchema = createActivitySchema.partial();

export type ActivityIdParam = z.infer<typeof activityIdParamSchema>;
export type CreateActivityBody = z.infer<typeof createActivitySchema>;
export type UpdateActivityBody = z.infer<typeof updateActivitySchema>;
