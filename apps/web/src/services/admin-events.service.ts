import api from './api';

export type EventPayload = {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  location: string;
  imageUrl?: string | null;
};

export async function createEvent(data: EventPayload) {
  const { data: event } = await api.post('/events', data);
  return event;
}

export async function updateEvent(id: number, data: Partial<EventPayload>) {
  const { data: event } = await api.put(`/events/${id}`, data);
  return event;
}

export async function deleteEvent(id: number) {
  await api.delete(`/events/${id}`);
}
