import api from './api';

export type Enrollment = {
  id: number;
  userId: number;
  activityId: number;
  activity?: {
    id: number;
    title: string;
    type: string;
    startTime: string;
    endTime: string;
    location: string;
    event: {
      id: number;
      title: string;
    };
  };
};

export async function getEnrollments(): Promise<Enrollment[]> {
  const { data } = await api.get('/enrollments');
  return data;
}

export async function enroll(activityId: number): Promise<Enrollment> {
  const { data } = await api.post('/enrollments', { activityId });
  return data;
}

export async function cancelEnrollment(enrollmentId: number): Promise<void> {
  await api.delete(`/enrollments/${enrollmentId}`);
}
