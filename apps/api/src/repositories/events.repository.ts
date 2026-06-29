import { prisma } from '@/config';

export async function findAllEvents() {
  return prisma.event.findMany({ orderBy: { startDate: 'asc' } });
}

export async function findEventById(id: number) {
  return prisma.event.findUnique({
    where: { id },
    include: {
      activities: {
        orderBy: { startTime: 'asc' },
        include: { _count: { select: { enrollments: true } } },
      },
    },
  });
}
