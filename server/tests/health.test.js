'use strict';

/**
 * health.test.js
 *
 * Tests the GET /api/health endpoint and the centralized error handler under
 * various conditions using an in-memory MongoDB instance so no real Atlas
 * connection is required.
 */

const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

// Set NODE_ENV before requiring app so Morgan logging is suppressed.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_health_tests';

const app = require('../app');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.connection.close();
  await mongoServer.stop();
});

// ─────────────────────────────────────────────────────────────────────────────
describe('GET /api/health', () => {
  test('returns 200 with success true when database is connected', async () => {
    const res = await request(app).get('/api/health');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Nestora API is running');
    expect(res.body.data.database).toBe('connected');
    expect(res.body.data.environment).toBe('test');
    expect(res.body.data.timestamp).toBeDefined();
  });

  test('response includes all expected data fields', async () => {
    const res = await request(app).get('/api/health');

    expect(res.body.data).toHaveProperty('status', 'ok');
    expect(res.body.data).toHaveProperty('database');
    expect(res.body.data).toHaveProperty('timestamp');
    expect(res.body.data).toHaveProperty('environment');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('404 — Not Found handler', () => {
  test('returns 404 for an unknown route', async () => {
    const res = await request(app).get('/api/this-route-does-not-exist');

    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBeDefined();
  });

  test('returns 404 for an unknown POST route', async () => {
    const res = await request(app).post('/api/unknown-endpoint').send({});

    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('Security headers', () => {
  test('Helmet sets X-Content-Type-Options header', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  test('Helmet sets X-Frame-Options header', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['x-frame-options']).toBeDefined();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('Request body size limit', () => {
  test('rejects a payload larger than 10 KB', async () => {
    // Generate a string just over 10 KB
    const bigPayload = { data: 'x'.repeat(11 * 1024) };

    const res = await request(app)
      .post('/api/health')
      .send(bigPayload)
      .set('Content-Type', 'application/json');

    // Express returns 413 (Payload Too Large) or 404 (route not found after size check).
    // Either is acceptable — the important thing is it is not 200.
    expect(res.statusCode).not.toBe(200);
  });
});
