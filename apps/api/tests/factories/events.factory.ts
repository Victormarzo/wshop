import { prisma } from '@/config';
import { faker } from '@faker-js/faker';
import { Event } from '@prisma/client';

export async function createEvent(params: Partial<Event> = {}): Promise<Event> {
  return prisma.event.create({
    data: {
      title: params.title || faker.lorem.words(3),
      description: params.description || faker.lorem.sentence(),
      startDate: params.startDate || faker.date.future(),
      endDate: params.endDate || faker.date.future(),
      location: params.location || faker.location.city(),
      imageUrl: params.imageUrl || null,
    },
  });
}
