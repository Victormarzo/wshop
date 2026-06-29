import api from './api';

export type Activity = {
  id: number;
  title: string;
  description: string;
  type: 'PALESTRA' | 'OFICINA' | 'VISITA_TECNICA';
  capacity: number;
  startTime: string;
  endTime: string;
  location: string;
  _count?: { enrollments: number };
};

export type Event = {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  location: string;
  imageUrl: string | null;
  activities?: Activity[];
};

export async function getEvents(): Promise<Event[]> {
  const { data } = await api.get('/events');
  return data;
}

export async function getEvent(id: number): Promise<Event> {
  const { data } = await api.get(`/events/${id}`);
  return data;
}
