import { notFoundError } from '@/errors';
import * as eventsRepository from '@/repositories/events.repository';
import { CreateEventBody, UpdateEventBody } from '@/schemas/events.schema';

export async function listEvents() {
  return eventsRepository.findAllEvents();
}

export async function getEvent(id: number) {
  const event = await eventsRepository.findEventById(id);
  if (!event) throw notFoundError();
  return event;
}

export async function createEvent(data: CreateEventBody) {
  return eventsRepository.createEvent(data);
}

export async function updateEvent(id: number, data: UpdateEventBody) {
  const event = await eventsRepository.findEventById(id);
  if (!event) throw notFoundError();
  return eventsRepository.updateEvent(id, data);
}

export async function deleteEvent(id: number) {
  const event = await eventsRepository.findEventById(id);
  if (!event) throw notFoundError();
  return eventsRepository.deleteEvent(id);
}
