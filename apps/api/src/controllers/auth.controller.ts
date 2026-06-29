import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as authService from '@/services/auth.service';
import { SignUpBody, SignInBody } from '@/schemas/auth.schema';

export async function signUp(req: Request<unknown, unknown, SignUpBody>, res: Response) {
  const user = await authService.signUp(req.body);
  res.status(httpStatus.CREATED).json({ id: user.id, email: user.email });
}

export async function signIn(req: Request<unknown, unknown, SignInBody>, res: Response) {
  const result = await authService.signIn(req.body);
  res.status(httpStatus.OK).json(result);
}
