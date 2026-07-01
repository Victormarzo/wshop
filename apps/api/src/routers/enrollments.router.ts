import { Router, IRouter } from 'express';
import { authenticateToken, validateBody, validateParams } from '@/middlewares';
import { enrollmentSchema, enrollmentIdParamSchema } from '@/schemas/enrollments.schema';
import * as enrollmentsController from '@/controllers/enrollments.controller';

const enrollmentsRouter: IRouter = Router();

enrollmentsRouter.use(authenticateToken);

enrollmentsRouter.post('/', validateBody(enrollmentSchema), enrollmentsController.enroll);
enrollmentsRouter.get('/', enrollmentsController.list);
enrollmentsRouter.delete(
  '/:id',
  validateParams(enrollmentIdParamSchema),
  enrollmentsController.cancel,
);

export { enrollmentsRouter };
