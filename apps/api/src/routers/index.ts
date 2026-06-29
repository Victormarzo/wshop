import { Router, IRouter } from 'express';
import { healthRouter } from './health.router';

const router: IRouter = Router();

router.use('/health', healthRouter);

export { router };
