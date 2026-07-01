import { Prisma } from '@prisma/client';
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

export async function createEvent(data: Prisma.EventCreateInput) {
  return prisma.event.create({ data });
}

export async function updateEvent(id: number, data: Prisma.EventUpdateInput) {
  return prisma.event.update({ where: { id }, data });
}

export async function deleteEvent(id: number) {
  return prisma.event.delete({ where: { id } });
}
