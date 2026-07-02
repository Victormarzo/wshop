import { Router, IRouter } from 'express';
import { authenticateToken, requireAdmin, validateBody, validateParams } from '@/middlewares';
import {
  activityIdParamSchema,
  createActivitySchema,
  updateActivitySchema,
} from '@/schemas/activities.schema';
import * as activitiesController from '@/controllers/activities.controller';

const activitiesRouter: IRouter = Router();

activitiesRouter.use(authenticateToken);
activitiesRouter.use(requireAdmin);

activitiesRouter.post('/', validateBody(createActivitySchema), activitiesController.create);
activitiesRouter.put(
  '/:id',
  validateParams(activityIdParamSchema),
  validateBody(updateActivitySchema),
  activitiesController.update,
);
activitiesRouter.delete('/:id', validateParams(activityIdParamSchema), activitiesController.remove);

export { activitiesRouter };
