import { ApplicationError } from '@/protocols';

export function notFoundError(): ApplicationError {
  return { name: 'NotFoundError', message: 'No result for this search!' };
}

export function unauthorizedError(): ApplicationError {
  return { name: 'UnauthorizedError', message: 'You must be signed in to continue' };
}

export function conflictError(message: string): ApplicationError {
  return { name: 'ConflictError', message };
}

export function invalidCredentialsError(): ApplicationError {
  return { name: 'InvalidCredentialsError', message: 'email or password are incorrect' };
}

export function badRequestError(message: string): ApplicationError {
  return { name: 'BadRequestError', message };
}

export function forbiddenError(): ApplicationError {
  return { name: 'ForbiddenError', message: 'You are not allowed to perform this action' };
}
