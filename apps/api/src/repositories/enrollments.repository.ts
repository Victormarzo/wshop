import { prisma } from '@/config';

export async function findActivityById(activityId: number) {
  return prisma.activity.findUnique({ where: { id: activityId } });
}

export async function countEnrollmentsByActivity(activityId: number) {
  return prisma.enrollment.count({ where: { activityId } });
}

export async function findEnrollmentByUserAndActivity(userId: number, activityId: number) {
  return prisma.enrollment.findUnique({ where: { userId_activityId: { userId, activityId } } });
}

export async function findOverlappingEnrollment(userId: number, startTime: Date, endTime: Date) {
  return prisma.enrollment.findFirst({
    where: {
      userId,
      activity: { startTime: { lt: endTime }, endTime: { gt: startTime } },
    },
  });
}

export async function createEnrollment(userId: number, activityId: number) {
  return prisma.enrollment.create({ data: { userId, activityId } });
}

export async function findEnrollmentsByUser(userId: number) {
  return prisma.enrollment.findMany({
    where: { userId },
    include: { activity: { include: { event: true } } },
    orderBy: { createdAt: 'asc' },
  });
}

export async function findEnrollmentById(id: number) {
  return prisma.enrollment.findUnique({ where: { id } });
}

export async function deleteEnrollment(id: number) {
  return prisma.enrollment.delete({ where: { id } });
}
