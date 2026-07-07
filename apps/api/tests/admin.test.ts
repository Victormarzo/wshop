import supertest from 'supertest';
import httpStatus from 'http-status';
import { faker } from '@faker-js/faker';
import { ActivityType, Event } from '@prisma/client';
import { app } from '@/app';
import { cleanDb, generateValidToken } from '@test/helpers';
import { createUser } from '@test/factories/users.factory';
import { createEvent } from '@test/factories/events.factory';
import { createActivity } from '@test/factories/activities.factory';

const server = supertest(app);

function validEventBody() {
  return {
    title: faker.lorem.words(3),
    description: faker.lorem.sentence(),
    startDate: faker.date.future().toISOString(),
    endDate: faker.date.future().toISOString(),
    location: faker.location.city(),
  };
}

function validActivityBody(eventId: number, event?: Event) {
  const startTime = event
    ? faker.date.between({ from: event.startDate, to: event.endDate })
    : faker.date.future();
  const endTime = event
    ? faker.date.between({ from: startTime, to: event.endDate })
    : faker.date.future();

  return {
    eventId,
    title: faker.lorem.words(3),
    description: faker.lorem.sentence(),
    type: ActivityType.PALESTRA,
    capacity: 30,
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString(),
    location: faker.location.city(),
  };
}

beforeEach(async () => {
  await cleanDb();
});

describe('POST /events', () => {
  it('should return 401 when no token is provided', async () => {
    const res = await server.post('/events').send(validEventBody());
    expect(res.status).toBe(httpStatus.UNAUTHORIZED);
  });

  it('should return 403 when user is not admin', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);

    const res = await server
      .post('/events')
      .set('Authorization', `Bearer ${token}`)
      .send(validEventBody());
    expect(res.status).toBe(httpStatus.FORBIDDEN);
  });

  it('should return 400 when body is invalid', async () => {
    const admin = await createUser({ isAdmin: true });
    const token = await generateValidToken(admin.id);

    const res = await server.post('/events').set('Authorization', `Bearer ${token}`).send({});
    expect(res.status).toBe(httpStatus.BAD_REQUEST);
  });

  it('should return 201 with created event', async () => {
    const admin = await createUser({ isAdmin: true });
    const token = await generateValidToken(admin.id);
    const body = validEventBody();

    const res = await server.post('/events').set('Authorization', `Bearer ${token}`).send(body);

    expect(res.status).toBe(httpStatus.CREATED);
    expect(res.body).toMatchObject({ title: body.title, location: body.location });
  });
});

describe('PUT /events/:id', () => {
  it('should return 403 when user is not admin', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);
    const event = await createEvent();

    const res = await server
      .put(`/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'novo' });
    expect(res.status).toBe(httpStatus.FORBIDDEN);
  });

  it('should return 404 when event does not exist', async () => {
    const admin = await createUser({ isAdmin: true });
    const token = await generateValidToken(admin.id);

    const res = await server
      .put('/events/999999')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'novo' });
    expect(res.status).toBe(httpStatus.NOT_FOUND);
  });

  it('should return 200 with updated event', async () => {
    const admin = await createUser({ isAdmin: true });
    const token = await generateValidToken(admin.id);
    const event = await createEvent();

    const res = await server
      .put(`/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Título Atualizado' });

    expect(res.status).toBe(httpStatus.OK);
    expect(res.body).toMatchObject({ id: event.id, title: 'Título Atualizado' });
  });
});

describe('DELETE /events/:id', () => {
  it('should return 403 when user is not admin', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);
    const event = await createEvent();

    const res = await server.delete(`/events/${event.id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(httpStatus.FORBIDDEN);
  });

  it('should return 404 when event does not exist', async () => {
    const admin = await createUser({ isAdmin: true });
    const token = await generateValidToken(admin.id);

    const res = await server.delete('/events/999999').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(httpStatus.NOT_FOUND);
  });

  it('should return 204 when event is deleted', async () => {
    const admin = await createUser({ isAdmin: true });
    const token = await generateValidToken(admin.id);
    const event = await createEvent();

    const res = await server.delete(`/events/${event.id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(httpStatus.NO_CONTENT);
  });
});

describe('POST /activities', () => {
  it('should return 403 when user is not admin', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);
    const event = await createEvent();

    const res = await server
      .post('/activities')
      .set('Authorization', `Bearer ${token}`)
      .send(validActivityBody(event.id));
    expect(res.status).toBe(httpStatus.FORBIDDEN);
  });

  it('should return 404 when event does not exist', async () => {
    const admin = await createUser({ isAdmin: true });
    const token = await generateValidToken(admin.id);

    const res = await server
      .post('/activities')
      .set('Authorization', `Bearer ${token}`)
      .send(validActivityBody(999999));
    expect(res.status).toBe(httpStatus.NOT_FOUND);
  });

  it('should return 201 with created activity', async () => {
    const admin = await createUser({ isAdmin: true });
    const token = await generateValidToken(admin.id);
    const event = await createEvent();
    const body = validActivityBody(event.id, event);

    const res = await server.post('/activities').set('Authorization', `Bearer ${token}`).send(body);

    expect(res.status).toBe(httpStatus.CREATED);
    expect(res.body).toMatchObject({ title: body.title, eventId: event.id });
  });

  it('should return 400 when activity is outside the event date range', async () => {
    const admin = await createUser({ isAdmin: true });
    const token = await generateValidToken(admin.id);
    const event = await createEvent();
    const body = {
      ...validActivityBody(event.id, event),
      startTime: faker.date.past().toISOString(),
    };

    const res = await server.post('/activities').set('Authorization', `Bearer ${token}`).send(body);
    expect(res.status).toBe(httpStatus.BAD_REQUEST);
  });
});

describe('PUT /activities/:id', () => {
  it('should return 403 when user is not admin', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);
    const event = await createEvent();
    const activity = await createActivity(event.id);

    const res = await server
      .put(`/activities/${activity.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'novo' });
    expect(res.status).toBe(httpStatus.FORBIDDEN);
  });

  it('should return 404 when activity does not exist', async () => {
    const admin = await createUser({ isAdmin: true });
    const token = await generateValidToken(admin.id);

    const res = await server
      .put('/activities/999999')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'novo' });
    expect(res.status).toBe(httpStatus.NOT_FOUND);
  });

  it('should return 200 with updated activity', async () => {
    const admin = await createUser({ isAdmin: true });
    const token = await generateValidToken(admin.id);
    const event = await createEvent();
    const activity = await createActivity(event.id);

    const res = await server
      .put(`/activities/${activity.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Atividade Atualizada' });

    expect(res.status).toBe(httpStatus.OK);
    expect(res.body).toMatchObject({ id: activity.id, title: 'Atividade Atualizada' });
  });

  it('should return 400 when updated activity falls outside the event date range', async () => {
    const admin = await createUser({ isAdmin: true });
    const token = await generateValidToken(admin.id);
    const event = await createEvent();
    const activity = await createActivity(event.id);

    const res = await server
      .put(`/activities/${activity.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ startTime: faker.date.past().toISOString() });

    expect(res.status).toBe(httpStatus.BAD_REQUEST);
  });
});

describe('DELETE /activities/:id', () => {
  it('should return 403 when user is not admin', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);
    const event = await createEvent();
    const activity = await createActivity(event.id);

    const res = await server
      .delete(`/activities/${activity.id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(httpStatus.FORBIDDEN);
  });

  it('should return 404 when activity does not exist', async () => {
    const admin = await createUser({ isAdmin: true });
    const token = await generateValidToken(admin.id);

    const res = await server.delete('/activities/999999').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(httpStatus.NOT_FOUND);
  });

  it('should return 204 when activity is deleted', async () => {
    const admin = await createUser({ isAdmin: true });
    const token = await generateValidToken(admin.id);
    const event = await createEvent();
    const activity = await createActivity(event.id);

    const res = await server
      .delete(`/activities/${activity.id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(httpStatus.NO_CONTENT);
  });
});
