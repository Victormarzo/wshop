import supertest from 'supertest';
import httpStatus from 'http-status';
import { app } from '@/app';
import { cleanDb, generateValidToken } from '@test/helpers';
import { createUser } from '@test/factories/users.factory';
import { createEvent } from '@test/factories/events.factory';
import { createActivity } from '@test/factories/activities.factory';
import { createEnrollment } from '@test/factories/enrollments.factory';

const server = supertest(app);

beforeEach(async () => {
  await cleanDb();
});

describe('POST /enrollments', () => {
  it('should return 401 when no token is provided', async () => {
    const res = await server.post('/enrollments').send({ activityId: 1 });
    expect(res.status).toBe(httpStatus.UNAUTHORIZED);
  });

  it('should return 400 when activityId is missing', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);

    const res = await server.post('/enrollments').set('Authorization', `Bearer ${token}`).send({});

    expect(res.status).toBe(httpStatus.BAD_REQUEST);
  });

  it('should return 404 when activity does not exist', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);

    const res = await server
      .post('/enrollments')
      .set('Authorization', `Bearer ${token}`)
      .send({ activityId: 999999 });

    expect(res.status).toBe(httpStatus.NOT_FOUND);
  });

  it('should return 409 when user is already enrolled', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);
    const event = await createEvent();
    const activity = await createActivity(event.id);
    await createEnrollment(user.id, activity.id);

    const res = await server
      .post('/enrollments')
      .set('Authorization', `Bearer ${token}`)
      .send({ activityId: activity.id });

    expect(res.status).toBe(httpStatus.CONFLICT);
  });

  it('should return 400 when activity overlaps another activity the user is already enrolled in', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);
    const event = await createEvent();
    const oficina = await createActivity(event.id, {
      startTime: new Date('2026-08-01T14:00:00Z'),
      endTime: new Date('2026-08-01T16:00:00Z'),
    });
    const palestra = await createActivity(event.id, {
      startTime: new Date('2026-08-01T15:00:00Z'),
      endTime: new Date('2026-08-01T17:00:00Z'),
    });
    await createEnrollment(user.id, oficina.id);

    const res = await server
      .post('/enrollments')
      .set('Authorization', `Bearer ${token}`)
      .send({ activityId: palestra.id });

    expect(res.status).toBe(httpStatus.BAD_REQUEST);
  });

  it('should return 201 when activity does not overlap another enrolled activity', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);
    const event = await createEvent();
    const oficina = await createActivity(event.id, {
      startTime: new Date('2026-08-01T14:00:00Z'),
      endTime: new Date('2026-08-01T16:00:00Z'),
    });
    const palestra = await createActivity(event.id, {
      startTime: new Date('2026-08-01T16:00:00Z'),
      endTime: new Date('2026-08-01T18:00:00Z'),
    });
    await createEnrollment(user.id, oficina.id);

    const res = await server
      .post('/enrollments')
      .set('Authorization', `Bearer ${token}`)
      .send({ activityId: palestra.id });

    expect(res.status).toBe(httpStatus.CREATED);
  });

  it('should return 400 when activity is at full capacity', async () => {
    const user = await createUser();
    const other = await createUser();
    const token = await generateValidToken(user.id);
    const event = await createEvent();
    const activity = await createActivity(event.id, { capacity: 1 });
    await createEnrollment(other.id, activity.id);

    const res = await server
      .post('/enrollments')
      .set('Authorization', `Bearer ${token}`)
      .send({ activityId: activity.id });

    expect(res.status).toBe(httpStatus.BAD_REQUEST);
  });

  it('should return 201 with enrollment on success', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);
    const event = await createEvent();
    const activity = await createActivity(event.id);

    const res = await server
      .post('/enrollments')
      .set('Authorization', `Bearer ${token}`)
      .send({ activityId: activity.id });

    expect(res.status).toBe(httpStatus.CREATED);
    expect(res.body).toMatchObject({ userId: user.id, activityId: activity.id });
  });
});

describe('GET /enrollments', () => {
  it('should return 401 when no token is provided', async () => {
    const res = await server.get('/enrollments');
    expect(res.status).toBe(httpStatus.UNAUTHORIZED);
  });

  it('should return 200 with empty array when user has no enrollments', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);

    const res = await server.get('/enrollments').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(httpStatus.OK);
    expect(res.body).toEqual([]);
  });

  it('should return 200 with only the user enrollments', async () => {
    const user = await createUser();
    const other = await createUser();
    const token = await generateValidToken(user.id);
    const event = await createEvent();
    const activity = await createActivity(event.id);
    await createEnrollment(user.id, activity.id);
    await createEnrollment(other.id, activity.id);

    const res = await server.get('/enrollments').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(httpStatus.OK);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ userId: user.id, activityId: activity.id });
  });
});

describe('DELETE /enrollments/:id', () => {
  it('should return 401 when no token is provided', async () => {
    const res = await server.delete('/enrollments/1');
    expect(res.status).toBe(httpStatus.UNAUTHORIZED);
  });

  it('should return 400 when id is not a number', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);

    const res = await server.delete('/enrollments/abc').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(httpStatus.BAD_REQUEST);
  });

  it('should return 404 when enrollment does not exist', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);

    const res = await server.delete('/enrollments/999999').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(httpStatus.NOT_FOUND);
  });

  it('should return 403 when enrollment belongs to another user', async () => {
    const user = await createUser();
    const other = await createUser();
    const token = await generateValidToken(user.id);
    const event = await createEvent();
    const activity = await createActivity(event.id);
    const enrollment = await createEnrollment(other.id, activity.id);

    const res = await server
      .delete(`/enrollments/${enrollment.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(httpStatus.FORBIDDEN);
  });

  it('should return 204 on success', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);
    const event = await createEvent();
    const activity = await createActivity(event.id);
    const enrollment = await createEnrollment(user.id, activity.id);

    const res = await server
      .delete(`/enrollments/${enrollment.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(httpStatus.NO_CONTENT);
  });
});
