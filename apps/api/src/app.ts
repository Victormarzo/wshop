import express, { Application } from 'express';
import 'express-async-errors';
import cors from 'cors';
import { handleApplicationErrors } from '@/middlewares';
import { router } from '@/routers';

const app: Application = express();

app.use(cors()).use(express.json()).use(router).use(handleApplicationErrors);

export { app };
