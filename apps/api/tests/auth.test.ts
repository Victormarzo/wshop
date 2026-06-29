import supertest from 'supertest';
import httpStatus from 'http-status';
import { app } from '@/app';
import { cleanDb } from '@test/helpers';
import { createUser } from '@test/factories/users.factory';

const server = supertest(app);

beforeEach(async () => {
  await cleanDb();
});

describe('POST /auth/sign-up', () => {
  it('should return 201 with user data on success', async () => {
    const body = { email: 'user@test.com', password: '123456' };

    const res = await server.post('/auth/sign-up').send(body);

    expect(res.status).toBe(httpStatus.CREATED);
    expect(res.body).toMatchObject({ email: body.email });
    expect(res.body).not.toHaveProperty('password');
  });

  it('should return 409 when email is already in use', async () => {
    const email = 'user@test.com';
    await createUser({ email });

    const res = await server.post('/auth/sign-up').send({ email, password: '123456' });

    expect(res.status).toBe(httpStatus.CONFLICT);
  });

  it('should return 400 when email is invalid', async () => {
    const res = await server
      .post('/auth/sign-up')
      .send({ email: 'not-an-email', password: '123456' });

    expect(res.status).toBe(httpStatus.BAD_REQUEST);
  });

  it('should return 400 when password is too short', async () => {
    const res = await server
      .post('/auth/sign-up')
      .send({ email: 'user@test.com', password: '123' });

    expect(res.status).toBe(httpStatus.BAD_REQUEST);
  });
});

describe('POST /auth/sign-in', () => {
  it('should return 200 with token and user on success', async () => {
    const password = '123456';
    const user = await createUser({ password });

    const res = await server.post('/auth/sign-in').send({ email: user.email, password });

    expect(res.status).toBe(httpStatus.OK);
    expect(res.body).toMatchObject({
      token: expect.any(String),
      user: { id: user.id, email: user.email },
    });
  });

  it('should return 401 when email does not exist', async () => {
    const res = await server
      .post('/auth/sign-in')
      .send({ email: 'ghost@test.com', password: '123456' });

    expect(res.status).toBe(httpStatus.UNAUTHORIZED);
  });

  it('should return 401 when password is wrong', async () => {
    const user = await createUser();

    const res = await server
      .post('/auth/sign-in')
      .send({ email: user.email, password: 'wrongpassword' });

    expect(res.status).toBe(httpStatus.UNAUTHORIZED);
  });

  it('should return 400 when body is missing', async () => {
    const res = await server.post('/auth/sign-in').send({});

    expect(res.status).toBe(httpStatus.BAD_REQUEST);
  });
});
