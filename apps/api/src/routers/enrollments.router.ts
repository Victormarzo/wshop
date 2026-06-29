import { Router } from 'express';
import { authenticateToken, validateBody } from '@/middlewares';
import { enrollmentSchema } from '@/schemas/enrollments.schema';
import * as enrollmentsController from '@/controllers/enrollments.controller';

const enrollmentsRouter = Router();

enrollmentsRouter.use(authenticateToken);

enrollmentsRouter.post('/', validateBody(enrollmentSchema), enrollmentsController.enroll);
enrollmentsRouter.get('/', enrollmentsController.list);

export { enrollmentsRouter };
