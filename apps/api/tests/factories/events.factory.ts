import { prisma } from '@/config';
import { faker } from '@faker-js/faker';
import { Event } from '@prisma/client';

export async function createEvent(params: Partial<Event> = {}): Promise<Event> {
  const startDate = params.startDate || faker.date.soon({ days: 10 });
  const endDate = params.endDate || faker.date.soon({ days: 5, refDate: startDate });

  return prisma.event.create({
    data: {
      title: params.title || faker.lorem.words(3),
      description: params.description || faker.lorem.sentence(),
      startDate,
      endDate,
      location: params.location || faker.location.city(),
      imageUrl: params.imageUrl || null,
    },
  });
}
