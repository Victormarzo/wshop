import api from './api';

export type ActivityPayload = {
  eventId: number;
  title: string;
  description: string;
  type: 'PALESTRA' | 'OFICINA' | 'VISITA_TECNICA';
  capacity: number;
  startTime: string;
  endTime: string;
  location: string;
};

export async function createActivity(data: ActivityPayload) {
  const { data: activity } = await api.post('/activities', data);
  return activity;
}

export async function updateActivity(id: number, data: Partial<ActivityPayload>) {
  const { data: activity } = await api.put(`/activities/${id}`, data);
  return activity;
}

export async function deleteActivity(id: number) {
  await api.delete(`/activities/${id}`);
}
