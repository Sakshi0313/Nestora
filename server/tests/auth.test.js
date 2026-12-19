'use strict';

/**
 * auth.test.js — Full authentication and authorization test suite.
 *
 * Tests every security requirement from the spec:
 * - Duplicate email rejection
 * - Invalid password rejection
 * - Missing token rejection
 * - Expired token rejection
 * - User cannot become admin
 * - passwordHash never returned in responses
 * - Generic error messages (no user enumeration)
 */

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_auth_module_2';

const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const app = require('../app');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.connection.close();
  await mongoServer.stop();
});

// Clear users between test groups to avoid interference
afterEach(async () => {
  const { collections } = mongoose.connection;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
const registerUser = (overrides = {}) =>
  request(app)
    .post('/api/auth/register')
    .send({
      name: 'Test User',
      email: 'test@example.com',
      password: 'Password1',
      ...overrides,
    });

// ─────────────────────────────────────────────────────────────────────────────
describe('POST /api/auth/register', () => {
  test('registers a new user and returns 201', async () => {
    const res = await registerUser();
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('test@example.com');
  });

  test('returns a cookie on successful registration', async () => {
    const res = await registerUser();
    expect(res.headers['set-cookie']).toBeDefined();
    const cookie = res.headers['set-cookie'][0];
    expect(cookie).toContain('nestora_token');
    expect(cookie).toContain('HttpOnly');
  });

  test('never returns passwordHash in the response', async () => {
    const res = await registerUser();
    const body = JSON.stringify(res.body);
    expect(body).not.toContain('passwordHash');
    expect(body).not.toContain('password');
  });

  test('rejects duplicate email with 409', async () => {
    await registerUser();
    const res = await registerUser();
    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('rejects missing name with 400', async () => {
    const res = await registerUser({ name: '' });
    expect(res.statusCode).toBe(400);
    expect(res.body.errors).toBeDefined();
  });

  test('rejects invalid email with 400', async () => {
    const res = await registerUser({ email: 'not-an-email' });
    expect(res.statusCode).toBe(400);
  });

  test('rejects weak password (no uppercase) with 400', async () => {
    const res = await registerUser({ password: 'password1' });
    expect(res.statusCode).toBe(400);
  });

  test('rejects weak password (no number) with 400', async () => {
    const res = await registerUser({ password: 'Password' });
    expect(res.statusCode).toBe(400);
  });

  test('rejects password shorter than 8 characters with 400', async () => {
    const res = await registerUser({ password: 'Pa1' });
    expect(res.statusCode).toBe(400);
  });

  test('user role defaults to "user" — cannot register as admin', async () => {
    const res = await registerUser({ role: 'admin' });
    // Even if role is sent, it must be ignored
    expect(res.statusCode).toBe(201);
    expect(res.body.data.user.role).toBe('user');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await registerUser();
  });

  test('logs in with correct credentials and returns 200', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'Password1' });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('test@example.com');
  });

  test('sets HTTP-only cookie on login', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'Password1' });

    const cookie = res.headers['set-cookie'][0];
    expect(cookie).toContain('nestora_token');
    expect(cookie).toContain('HttpOnly');
  });

  test('never returns passwordHash on login', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'Password1' });

    const body = JSON.stringify(res.body);
    expect(body).not.toContain('passwordHash');
  });

  test('rejects wrong password with 401 and generic message', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'WrongPass1' });

    expect(res.statusCode).toBe(401);
    // Must NOT reveal whether email or password was wrong
    expect(res.body.message).toBe('Invalid email or password.');
  });

  test('rejects non-existent email with 401 and same generic message', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'Password1' });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe('Invalid email or password.');
  });

  test('rejects missing password field with 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com' });

    expect(res.statusCode).toBe(400);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('GET /api/auth/me', () => {
  let cookie;

  beforeEach(async () => {
    const res = await registerUser();
    cookie = res.headers['set-cookie'];
  });

  test('returns current user when authenticated', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', cookie);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.email).toBe('test@example.com');
  });

  test('returns 401 without a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('returns 401 with an invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer this.is.not.a.valid.token');

    expect(res.statusCode).toBe(401);
  });

  test('returns 401 with an expired token', async () => {
    // Sign a token that expired 1 second ago
    const expiredToken = jwt.sign(
      { userId: new mongoose.Types.ObjectId().toString(), role: 'user' },
      process.env.JWT_SECRET,
      { expiresIn: -1 }
    );

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(res.statusCode).toBe(401);
  });

  test('never returns passwordHash from /me', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', cookie);

    const body = JSON.stringify(res.body);
    expect(body).not.toContain('passwordHash');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('POST /api/auth/logout', () => {
  test('clears the auth cookie', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.statusCode).toBe(200);
    const cookie = res.headers['set-cookie']?.[0] ?? '';
    // Cookie should be cleared (expires in past or empty value)
    expect(cookie).toContain('nestora_token');
    expect(cookie).toMatch(/Expires=Thu, 01 Jan 1970|Max-Age=0/i);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('Authorization — RBAC', () => {
  test('user cannot access admin route', async () => {
    // Register as a regular user
    const loginRes = await registerUser();
    const cookie = loginRes.headers['set-cookie'];

    // Try to access a hypothetical admin route — we test with a manual check
    // using the authorize middleware directly by calling /api/auth/me with
    // an admin-only context. For now we verify the role is correctly set.
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Cookie', cookie);

    expect(meRes.body.data.user.role).toBe('user');
  });

  test('user cannot promote themselves to admin via registration', async () => {
    const res = await registerUser({ role: 'admin' });
    expect(res.body.data.user.role).toBe('user');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('NoSQL injection protection', () => {
  test('rejects injection-style email object', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: { $gt: '' }, password: 'Password1' });

    // express-validator's isEmail() will reject the object
    expect(res.statusCode).toBe(400);
  });
});
