import { Router, IRouter } from 'express';

const healthRouter: IRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({ status: 'ok' });
});

export { healthRouter };
