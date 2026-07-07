import { prisma } from '@/config';
import { faker } from '@faker-js/faker';
import { Activity, ActivityType } from '@prisma/client';

export async function createActivity(
  eventId: number,
  params: Partial<Activity> = {},
): Promise<Activity> {
  let startTime = params.startTime;
  let endTime = params.endTime;

  if (!startTime || !endTime) {
    const event = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
    startTime = startTime || faker.date.between({ from: event.startDate, to: event.endDate });
    endTime = endTime || faker.date.between({ from: startTime, to: event.endDate });
  }

  return prisma.activity.create({
    data: {
      eventId,
      title: params.title || faker.lorem.words(3),
      description: params.description || faker.lorem.sentence(),
      type: params.type || ActivityType.PALESTRA,
      capacity: params.capacity ?? 10,
      startTime,
      endTime,
      location: params.location || faker.location.city(),
    },
  });
}
