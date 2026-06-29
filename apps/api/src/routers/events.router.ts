import { Router, RequestHandler } from 'express';
import { authenticateToken, validateParams } from '@/middlewares';
import { eventIdParamSchema } from '@/schemas/events.schema';
import * as eventsController from '@/controllers/events.controller';

const eventsRouter = Router();

eventsRouter.use(authenticateToken as unknown as RequestHandler);

eventsRouter.get('/', eventsController.list);
eventsRouter.get('/:id', validateParams(eventIdParamSchema), eventsController.getById);

export { eventsRouter };
