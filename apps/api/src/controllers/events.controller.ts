import { Request, Response } from 'express';
import httpStatus from 'http-status';
import * as eventsService from '@/services/events.service';

export async function list(_req: Request, res: Response) {
  const events = await eventsService.listEvents();
  res.status(httpStatus.OK).json(events);
}

export async function getById(req: Request, res: Response) {
  const id = Number(req.params.id);
  const event = await eventsService.getEvent(id);
  res.status(httpStatus.OK).json(event);
}

export async function create(req: Request, res: Response) {
  const event = await eventsService.createEvent(req.body);
  res.status(httpStatus.CREATED).json(event);
}

export async function update(req: Request, res: Response) {
  const id = Number(req.params.id);
  const event = await eventsService.updateEvent(id, req.body);
  res.status(httpStatus.OK).json(event);
}

export async function remove(req: Request, res: Response) {
  const id = Number(req.params.id);
  await eventsService.deleteEvent(id);
  res.status(httpStatus.NO_CONTENT).send();
}
