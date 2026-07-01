import { Prisma } from '@prisma/client';
import { prisma } from '@/config';

export async function findActivityById(id: number) {
  return prisma.activity.findUnique({ where: { id } });
}

export async function createActivity(data: Prisma.ActivityCreateInput) {
  return prisma.activity.create({ data });
}

export async function updateActivity(id: number, data: Prisma.ActivityUpdateInput) {
  return prisma.activity.update({ where: { id }, data });
}

export async function deleteActivity(id: number) {
  return prisma.activity.delete({ where: { id } });
}
