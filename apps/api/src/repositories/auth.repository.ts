import { prisma } from '@/config';

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export async function createUser(email: string, hashedPassword: string) {
  return prisma.user.create({ data: { email, password: hashedPassword } });
}

export async function createSession(userId: number, token: string) {
  return prisma.session.create({ data: { userId, token } });
}
