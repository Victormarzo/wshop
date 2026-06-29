import { Router, IRouter } from 'express';
import { healthRouter } from './health.router';
import { authRouter } from './auth.router';

const router: IRouter = Router();

router.use('/health', healthRouter);
router.use('/auth', authRouter);

export { router };
