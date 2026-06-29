import { notFoundError, conflictError, badRequestError } from '@/errors';
import * as enrollmentsRepository from '@/repositories/enrollments.repository';

export async function enroll(userId: number, activityId: number) {
  const activity = await enrollmentsRepository.findActivityById(activityId);
  if (!activity) throw notFoundError();

  const existing = await enrollmentsRepository.findEnrollmentByUserAndActivity(userId, activityId);
  if (existing) throw conflictError('User already enrolled in this activity');

  const count = await enrollmentsRepository.countEnrollmentsByActivity(activityId);
  if (count >= activity.capacity) throw badRequestError('Activity is at full capacity');

  return enrollmentsRepository.createEnrollment(userId, activityId);
}

export async function listEnrollments(userId: number) {
  return enrollmentsRepository.findEnrollmentsByUser(userId);
}
