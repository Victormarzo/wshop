import { Router, IRouter } from 'express';
import { authenticateToken, requireAdmin, validateBody, validateParams } from '@/middlewares';
import { eventIdParamSchema, createEventSchema, updateEventSchema } from '@/schemas/events.schema';
import * as eventsController from '@/controllers/events.controller';

const eventsRouter: IRouter = Router();

eventsRouter.use(authenticateToken);

eventsRouter.get('/', eventsController.list);
eventsRouter.get('/:id', validateParams(eventIdParamSchema), eventsController.getById);

eventsRouter.post('/', requireAdmin, validateBody(createEventSchema), eventsController.create);
eventsRouter.put(
  '/:id',
  requireAdmin,
  validateParams(eventIdParamSchema),
  validateBody(updateEventSchema),
  eventsController.update,
);
eventsRouter.delete(
  '/:id',
  requireAdmin,
  validateParams(eventIdParamSchema),
  eventsController.remove,
);

export { eventsRouter };
