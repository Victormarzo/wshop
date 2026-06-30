import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as enrollmentsService from '@/services/enrollments.service';

export async function enroll(req: Request, res: Response) {
  const enrollment = await enrollmentsService.enroll(req.userId!, req.body.activityId);
  res.status(httpStatus.CREATED).json(enrollment);
}

export async function list(req: Request, res: Response) {
  const enrollments = await enrollmentsService.listEnrollments(req.userId!);
  res.status(httpStatus.OK).json(enrollments);
}

export async function cancel(req: Request, res: Response) {
  await enrollmentsService.cancelEnrollment(req.userId!, Number(req.params.id));
  res.sendStatus(httpStatus.NO_CONTENT);
}
