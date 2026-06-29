import supertest from 'supertest';
import httpStatus from 'http-status';
import { app } from '@/app';
import { cleanDb, generateValidToken } from '@test/helpers';
import { createUser } from '@test/factories/users.factory';
import { createEvent } from '@test/factories/events.factory';

const server = supertest(app);

beforeEach(async () => {
  await cleanDb();
});

describe('GET /events', () => {
  it('should return 401 when no token is provided', async () => {
    const res = await server.get('/events');
    expect(res.status).toBe(httpStatus.UNAUTHORIZED);
  });

  it('should return 401 when token is invalid', async () => {
    const res = await server.get('/events').set('Authorization', 'Bearer invalidtoken');
    expect(res.status).toBe(httpStatus.UNAUTHORIZED);
  });

  it('should return 200 with empty array when there are no events', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);

    const res = await server.get('/events').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(httpStatus.OK);
    expect(res.body).toEqual([]);
  });

  it('should return 200 with list of events', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);
    const event = await createEvent();

    const res = await server.get('/events').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(httpStatus.OK);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ id: event.id, title: event.title });
  });
});

describe('GET /events/:id', () => {
  it('should return 401 when no token is provided', async () => {
    const res = await server.get('/events/1');
    expect(res.status).toBe(httpStatus.UNAUTHORIZED);
  });

  it('should return 400 when id is not a number', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);

    const res = await server.get('/events/abc').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(httpStatus.BAD_REQUEST);
  });

  it('should return 404 when event does not exist', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);

    const res = await server.get('/events/999999').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(httpStatus.NOT_FOUND);
  });

  it('should return 200 with event and activities', async () => {
    const user = await createUser();
    const token = await generateValidToken(user.id);
    const event = await createEvent();

    const res = await server.get(`/events/${event.id}`).set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(httpStatus.OK);
    expect(res.body).toMatchObject({ id: event.id, title: event.title, activities: [] });
  });
});
