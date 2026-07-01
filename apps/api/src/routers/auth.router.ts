import { Router, IRouter } from 'express';
import { validateBody } from '@/middlewares';
import { signUpSchema, signInSchema } from '@/schemas/auth.schema';
import * as authController from '@/controllers/auth.controller';

const authRouter: IRouter = Router();

authRouter.post('/sign-up', validateBody(signUpSchema), authController.signUp);
authRouter.post('/sign-in', validateBody(signInSchema), authController.signIn);

export { authRouter };
