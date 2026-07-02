import api from './api';

export type SignInBody = { email: string; password: string };
export type SignUpBody = { email: string; password: string };
export type AuthResponse = { token: string; user: { id: number; email: string; isAdmin: boolean } };

export async function signIn(body: SignInBody): Promise<AuthResponse> {
  const { data } = await api.post('/auth/sign-in', body);
  return data;
}

export async function signUp(body: SignUpBody): Promise<{ id: number; email: string }> {
  const { data } = await api.post('/auth/sign-up', body);
  return data;
}
