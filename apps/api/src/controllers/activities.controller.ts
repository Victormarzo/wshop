import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as activitiesService from '@/services/activities.service';

export async function create(req: Request, res: Response) {
  const activity = await activitiesService.createActivity(req.body);
  res.status(httpStatus.CREATED).json(activity);
}

export async function update(req: Request, res: Response) {
  const id = Number(req.params.id);
  const activity = await activitiesService.updateActivity(id, req.body);
  res.status(httpStatus.OK).json(activity);
}

export async function remove(req: Request, res: Response) {
  const id = Number(req.params.id);
  await activitiesService.deleteActivity(id);
  res.status(httpStatus.NO_CONTENT).send();
}
