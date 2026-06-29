import { notFoundError } from '@/errors';
import * as eventsRepository from '@/repositories/events.repository';

export async function listEvents() {
  return eventsRepository.findAllEvents();
}

export async function getEvent(id: number) {
  const event = await eventsRepository.findEventById(id);
  if (!event) throw notFoundError();
  return event;
}
