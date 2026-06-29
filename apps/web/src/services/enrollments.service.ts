import api from './api';

export type Enrollment = {
  id: number;
  userId: number;
  activityId: number;
};

export async function getEnrollments(): Promise<Enrollment[]> {
  const { data } = await api.get('/enrollments');
  return data;
}

export async function enroll(activityId: number): Promise<Enrollment> {
  const { data } = await api.post('/enrollments', { activityId });
  return data;
}
