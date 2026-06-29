import { Request, Response, NextFunction } from 'express';
import httpStatus from 'http-status';
import { ZodSchema } from 'zod';

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(httpStatus.BAD_REQUEST).send({
        message: 'Validation error',
        errors: result.error.flatten().fieldErrors,
      });
    }
    req.body = result.data;
    return next();
  };
}

export function validateParams<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      return res.status(httpStatus.BAD_REQUEST).send({
        message: 'Validation error',
        errors: result.error.flatten().fieldErrors,
      });
    }
    req.params = result.data as typeof req.params;
    return next();
  };
}
