import { ApplicationError } from '@/protocols';
import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';

const ERROR_STATUS_MAP: Record<string, number> = {
  NotFoundError: httpStatus.NOT_FOUND,
  ConflictError: httpStatus.CONFLICT,
  InvalidCredentialsError: httpStatus.UNAUTHORIZED,
  UnauthorizedError: httpStatus.UNAUTHORIZED,
  ForbiddenError: httpStatus.FORBIDDEN,
  BadRequestError: httpStatus.BAD_REQUEST,
};

export function handleApplicationErrors(
  err: ApplicationError | Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  const status = ERROR_STATUS_MAP[err.name] ?? httpStatus.INTERNAL_SERVER_ERROR;

  if (status === httpStatus.INTERNAL_SERVER_ERROR) {
    console.error(err);
  }

  res.status(status).send({ message: err.message });
}
