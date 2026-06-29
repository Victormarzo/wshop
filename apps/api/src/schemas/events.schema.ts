import { z } from 'zod';

export const eventIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type EventIdParam = z.infer<typeof eventIdParamSchema>;
