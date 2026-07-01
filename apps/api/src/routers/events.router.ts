import { Router, IRouter } from 'express';
import { authenticateToken, validateParams } from '@/middlewares';
import { eventIdParamSchema } from '@/schemas/events.schema';
import * as eventsController from '@/controllers/events.controller';

const eventsRouter: IRouter = Router();

eventsRouter.use(authenticateToken);

eventsRouter.get('/', eventsController.list);
eventsRouter.get('/:id', validateParams(eventIdParamSchema), eventsController.getById);

export { eventsRouter };
