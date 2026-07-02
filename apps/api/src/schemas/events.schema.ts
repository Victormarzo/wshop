import { z } from 'zod';

export const eventIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const createEventSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  location: z.string().min(1),
  imageUrl: z.string().url().optional().nullable(),
});

export const updateEventSchema = createEventSchema.partial();

export type EventIdParam = z.infer<typeof eventIdParamSchema>;
export type CreateEventBody = z.infer<typeof createEventSchema>;
export type UpdateEventBody = z.infer<typeof updateEventSchema>;
