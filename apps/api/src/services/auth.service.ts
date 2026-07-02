import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { conflictError, invalidCredentialsError } from '@/errors';
import * as authRepository from '@/repositories/auth.repository';
import { SignUpBody, SignInBody } from '@/schemas/auth.schema';

export async function signUp({ email, password }: SignUpBody) {
  const existing = await authRepository.findUserByEmail(email);
  if (existing) throw conflictError('Email already in use');

  const hashedPassword = await bcrypt.hash(password, 10);
  return authRepository.createUser(email, hashedPassword);
}

export async function signIn({ email, password }: SignInBody) {
  const user = await authRepository.findUserByEmail(email);
  if (!user) throw invalidCredentialsError();

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw invalidCredentialsError();

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET as string, {
    expiresIn: '7d',
  });
  await authRepository.createSession(user.id, token);

  return { token, user: { id: user.id, email: user.email, isAdmin: user.isAdmin } };
}
