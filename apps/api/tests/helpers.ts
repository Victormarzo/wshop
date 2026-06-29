import { prisma } from '@/config';
import * as jwt from 'jsonwebtoken';

export async function cleanDb() {
  await prisma.enrollment.deleteMany({});
  await prisma.session.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.activity.deleteMany({});
  await prisma.event.deleteMany({});
}

export async function generateValidToken(userId: number): Promise<string> {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET as string);
  await prisma.session.create({ data: { userId, token } });
  return token;
}
