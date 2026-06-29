import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import dotenvExpand from 'dotenv-expand';

const env = dotenv.config({ path: `.env.${process.env.NODE_ENV || 'development'}` });
dotenvExpand.expand(env);

export const prisma = new PrismaClient();

export async function connectDb(): Promise<void> {
  await prisma.$connect();
}

export async function disconnectDb(): Promise<void> {
  await prisma.$disconnect();
}
