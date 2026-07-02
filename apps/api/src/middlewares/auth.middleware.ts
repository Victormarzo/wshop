import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import * as jwt from 'jsonwebtoken';
import { unauthorizedError, forbiddenError } from '@/errors';
import { prisma } from '@/config';

export async function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.header('Authorization');
  if (!authHeader) return generateUnauthorizedResponse(res);

  const token = authHeader.split(' ')[1];
  if (!token) return generateUnauthorizedResponse(res);

  try {
    const { userId } = jwt.verify(token, process.env.JWT_SECRET as string) as { userId: number };

    const session = await prisma.session.findFirst({ where: { token } });
    if (!session) return generateUnauthorizedResponse(res);

    req.userId = userId;
    return next();
  } catch {
    return generateUnauthorizedResponse(res);
  }
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user?.isAdmin) return res.status(httpStatus.FORBIDDEN).send(forbiddenError());
  return next();
}

function generateUnauthorizedResponse(res: Response) {
  res.status(httpStatus.UNAUTHORIZED).send(unauthorizedError());
}
