import { prisma } from '@/config';
import { Enrollment } from '@prisma/client';

export async function createEnrollment(userId: number, activityId: number): Promise<Enrollment> {
  return prisma.enrollment.create({ data: { userId, activityId } });
}
