import { Router, IRouter } from 'express';
import { healthRouter } from './health.router';
import { authRouter } from './auth.router';
import { eventsRouter } from './events.router';

const router: IRouter = Router();

router.use('/health', healthRouter);
router.use('/auth', authRouter);
router.use('/events', eventsRouter);

export { router };
