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
