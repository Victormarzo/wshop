import { Router, IRouter } from 'express';
import { healthRouter } from './health.router';
import { authRouter } from './auth.router';
import { eventsRouter } from './events.router';
import { enrollmentsRouter } from './enrollments.router';
import { activitiesRouter } from './activities.router';

const router: IRouter = Router();

router.use('/health', healthRouter);
router.use('/auth', authRouter);
router.use('/events', eventsRouter);
router.use('/enrollments', enrollmentsRouter);
router.use('/activities', activitiesRouter);

export { router };
