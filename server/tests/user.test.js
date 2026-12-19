'use strict';

/**
 * user.test.js — Profile retrieval, update, and security tests.
 */

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_user_module_3';

const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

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

afterEach(async () => {
  const { collections } = mongoose.connection;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

// ── Helpers ───────────────────────────────────────────────────────────────────
const registerAndLogin = async (overrides = {}) => {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Profile User',
    email: 'profile@example.com',
    password: 'Password1',
    ...overrides,
  });
  return res.headers['set-cookie'];
};

// ─────────────────────────────────────────────────────────────────────────────
describe('GET /api/users/me', () => {
  test('returns authenticated user profile', async () => {
    const cookie = await registerAndLogin();
    const res = await request(app).get('/api/users/me').set('Cookie', cookie);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('profile@example.com');
  });

  test('returns 401 without authentication', async () => {
    const res = await request(app).get('/api/users/me');
    expect(res.statusCode).toBe(401);
  });

  test('never returns passwordHash', async () => {
    const cookie = await registerAndLogin();
    const res = await request(app).get('/api/users/me').set('Cookie', cookie);
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('PUT /api/users/profile', () => {
  test('updates allowed profile fields', async () => {
    const cookie = await registerAndLogin();
    const res = await request(app)
      .put('/api/users/profile')
      .set('Cookie', cookie)
      .send({
        name: 'Updated Name',
        profile: {
          city: 'Pune',
          bio: 'Software developer looking for a room.',
          minBudget: 8000,
          maxBudget: 15000,
          foodPreference: 'vegetarian',
          sleepSchedule: 'early-bird',
        },
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.name).toBe('Updated Name');
    expect(res.body.data.user.profile.city).toBe('Pune');
    expect(res.body.data.user.profile.foodPreference).toBe('vegetarian');
  });

  test('updates profile completion score after update', async () => {
    const cookie = await registerAndLogin();
    const res = await request(app)
      .put('/api/users/profile')
      .set('Cookie', cookie)
      .send({
        profile: {
          bio: 'Looking for a room.',
          city: 'Mumbai',
          minBudget: 5000,
          maxBudget: 10000,
        },
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.profileCompletion).toBeGreaterThan(0);
  });

  test('ignores protected fields — cannot change role', async () => {
    const cookie = await registerAndLogin();
    const res = await request(app)
      .put('/api/users/profile')
      .set('Cookie', cookie)
      .send({ role: 'admin', name: 'Hacker' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.role).toBe('user');
  });

  test('ignores passwordHash in update body', async () => {
    const cookie = await registerAndLogin();
    const res = await request(app)
      .put('/api/users/profile')
      .set('Cookie', cookie)
      .send({ passwordHash: 'evil_hash', name: 'Valid Name' });

    expect(res.statusCode).toBe(200);
    expect(JSON.stringify(res.body)).not.toContain('evil_hash');
  });

  test('rejects invalid food preference', async () => {
    const cookie = await registerAndLogin();
    const res = await request(app)
      .put('/api/users/profile')
      .set('Cookie', cookie)
      .send({ profile: { foodPreference: 'invalid-value' } });

    expect(res.statusCode).toBe(400);
  });

  test('rejects age outside valid range', async () => {
    const cookie = await registerAndLogin();
    const res = await request(app)
      .put('/api/users/profile')
      .set('Cookie', cookie)
      .send({ profile: { age: 10 } });

    expect(res.statusCode).toBe(400);
  });

  test('returns 401 without authentication', async () => {
    const res = await request(app)
      .put('/api/users/profile')
      .send({ name: 'No Auth' });
    expect(res.statusCode).toBe(401);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('GET /api/users/:id — public profile', () => {
  test('returns limited public fields for a valid user', async () => {
    const cookie = await registerAndLogin();
    const meRes = await request(app).get('/api/users/me').set('Cookie', cookie);
    const userId = meRes.body.data.user._id;

    const res = await request(app)
      .get(`/api/users/${userId}`)
      .set('Cookie', cookie);

    expect(res.statusCode).toBe(200);
    // Public profile should contain name and bio
    expect(res.body.data.user.name).toBe('Profile User');
    // Should NOT expose email or phone
    expect(res.body.data.user.email).toBeUndefined();
    expect(res.body.data.user.phone).toBeUndefined();
  });

  test('returns 400 for invalid MongoDB ID format', async () => {
    const cookie = await registerAndLogin();
    const res = await request(app)
      .get('/api/users/not-a-valid-id')
      .set('Cookie', cookie);
    expect(res.statusCode).toBe(400);
  });

  test('returns 404 for non-existent user ID', async () => {
    const cookie = await registerAndLogin();
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app)
      .get(`/api/users/${fakeId}`)
      .set('Cookie', cookie);
    expect(res.statusCode).toBe(404);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('Profile completion calculation', () => {
  const { calculateProfileCompletion } = require('../utils/profileCompletion');

  test('returns 0 for empty user', () => {
    expect(calculateProfileCompletion({})).toBe(0);
  });

  test('increases when fields are filled', () => {
    const partial = {
      name: 'Test',
      profile: { city: 'Pune', bio: 'Hello', minBudget: 5000, maxBudget: 10000 },
    };
    expect(calculateProfileCompletion(partial)).toBeGreaterThan(0);
  });

  test('returns higher score for more complete profile', () => {
    const minimal = { name: 'Test', profile: {} };
    const fuller = {
      name: 'Test',
      phone: '9876543210',
      profile: {
        bio: 'Bio', city: 'Pune',
        minBudget: 5000, maxBudget: 10000,
        occupation: 'Dev', foodPreference: 'vegetarian',
        sleepSchedule: 'early-bird', workSchedule: 'office',
        preferredLocalities: ['Hinjawadi'],
        lifestyleTags: ['fitness'],
      },
    };
    expect(calculateProfileCompletion(fuller)).toBeGreaterThan(
      calculateProfileCompletion(minimal)
    );
  });

  test('never exceeds 100', () => {
    const full = {
      name: 'Test', phone: '1234567890', avatar: 'avatar.jpg',
      profile: {
        bio: 'bio', city: 'city', occupation: 'dev',
        minBudget: 1, maxBudget: 2,
        foodPreference: 'vegetarian', smokingPreference: 'non-smoker',
        sleepSchedule: 'early-bird', workSchedule: 'office',
        preferredLocalities: ['loc1'], lifestyleTags: ['tag1'],
        preferredAmenities: ['wifi'],
      },
    };
    expect(calculateProfileCompletion(full)).toBeLessThanOrEqual(100);
  });
});
