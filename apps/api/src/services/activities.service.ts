import { notFoundError } from '@/errors';
import * as activitiesRepository from '@/repositories/activities.repository';
import * as eventsRepository from '@/repositories/events.repository';
import { CreateActivityBody, UpdateActivityBody } from '@/schemas/activities.schema';

export async function createActivity(data: CreateActivityBody) {
  const event = await eventsRepository.findEventById(data.eventId);
  if (!event) throw notFoundError();
  return activitiesRepository.createActivity({
    title: data.title,
    description: data.description,
    type: data.type,
    capacity: data.capacity,
    startTime: data.startTime,
    endTime: data.endTime,
    location: data.location,
    event: { connect: { id: data.eventId } },
  });
}

export async function updateActivity(id: number, data: UpdateActivityBody) {
  const activity = await activitiesRepository.findActivityById(id);
  if (!activity) throw notFoundError();
  const { eventId: _eventId, ...rest } = data;
  return activitiesRepository.updateActivity(id, rest);
}

export async function deleteActivity(id: number) {
  const activity = await activitiesRepository.findActivityById(id);
  if (!activity) throw notFoundError();
  return activitiesRepository.deleteActivity(id);
}
