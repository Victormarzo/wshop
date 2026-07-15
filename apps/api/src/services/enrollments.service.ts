import { notFoundError, conflictError, badRequestError, forbiddenError } from '@/errors';
import * as enrollmentsRepository from '@/repositories/enrollments.repository';

export async function enroll(userId: number, activityId: number) {
  const activity = await enrollmentsRepository.findActivityById(activityId);
  if (!activity) throw notFoundError();

  const existing = await enrollmentsRepository.findEnrollmentByUserAndActivity(userId, activityId);
  if (existing) throw conflictError('User already enrolled in this activity');

  const overlapping = await enrollmentsRepository.findOverlappingEnrollment(
    userId,
    activity.startTime,
    activity.endTime,
  );
  if (overlapping) throw badRequestError('Time conflict with another enrolled activity');

  const count = await enrollmentsRepository.countEnrollmentsByActivity(activityId);
  if (count >= activity.capacity) throw badRequestError('Activity is at full capacity');

  return enrollmentsRepository.createEnrollment(userId, activityId);
}

export async function listEnrollments(userId: number) {
  return enrollmentsRepository.findEnrollmentsByUser(userId);
}

export async function cancelEnrollment(userId: number, enrollmentId: number) {
  const enrollment = await enrollmentsRepository.findEnrollmentById(enrollmentId);
  if (!enrollment) throw notFoundError();
  if (enrollment.userId !== userId) throw forbiddenError();
  return enrollmentsRepository.deleteEnrollment(enrollmentId);
}
