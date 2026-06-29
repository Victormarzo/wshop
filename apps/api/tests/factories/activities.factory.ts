import { prisma } from '@/config';
import { faker } from '@faker-js/faker';
import { Activity, ActivityType } from '@prisma/client';

export async function createActivity(
  eventId: number,
  params: Partial<Activity> = {},
): Promise<Activity> {
  return prisma.activity.create({
    data: {
      eventId,
      title: params.title || faker.lorem.words(3),
      description: params.description || faker.lorem.sentence(),
      type: params.type || ActivityType.PALESTRA,
      capacity: params.capacity ?? 10,
      startTime: params.startTime || faker.date.future(),
      endTime: params.endTime || faker.date.future(),
      location: params.location || faker.location.city(),
    },
  });
}
