import { Event } from '@prisma/client';
import { badRequestError, notFoundError } from '@/errors';
import * as activitiesRepository from '@/repositories/activities.repository';
import * as eventsRepository from '@/repositories/events.repository';
import { CreateActivityBody, UpdateActivityBody } from '@/schemas/activities.schema';

function assertWithinEventDuration(startTime: Date, endTime: Date, event: Event) {
  if (startTime < event.startDate || endTime > event.endDate) {
    throw badRequestError("Activity must occur within the event's date range");
  }
}

export async function createActivity(data: CreateActivityBody) {
  const event = await eventsRepository.findEventById(data.eventId);
  if (!event) throw notFoundError();
  assertWithinEventDuration(data.startTime, data.endTime, event);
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

  if (rest.startTime || rest.endTime) {
    const event = await eventsRepository.findEventById(activity.eventId);
    if (!event) throw notFoundError();
    assertWithinEventDuration(
      rest.startTime ?? activity.startTime,
      rest.endTime ?? activity.endTime,
      event,
    );
  }

  return activitiesRepository.updateActivity(id, rest);
}

export async function deleteActivity(id: number) {
  const activity = await activitiesRepository.findActivityById(id);
  if (!activity) throw notFoundError();
  return activitiesRepository.deleteActivity(id);
}
