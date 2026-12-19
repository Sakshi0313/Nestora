'use strict';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_listing_module_4';

const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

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
  for (const key in collections) await collections[key].deleteMany({});
});

// ── Helpers ───────────────────────────────────────────────────────────────────
const registerUser = async (email = 'owner@example.com') => {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Listing Owner', email, password: 'Password1',
  });
  return res.headers['set-cookie'];
};

const validListing = (overrides = {}) => ({
  title: 'Spacious private room in Hinjawadi',
  description: 'Well-furnished private room with AC and Wi-Fi in a 3BHK flat.',
  listingType: 'private-room',
  propertyType: 'apartment',
  location: { city: 'Pune', locality: 'Hinjawadi', pincode: '411057' },
  monthlyRent: 10000,
  deposit: 20000,
  availableFrom: new Date(Date.now() + 86400000).toISOString(),
  totalOccupants: 3,
  currentOccupants: 2,
  amenities: ['wifi', 'ac', 'furnished'],
  ...overrides,
});

// ─────────────────────────────────────────────────────────────────────────────
describe('POST /api/listings', () => {
  test('creates a listing and returns 201', async () => {
    const cookie = await registerUser();
    const res = await request(app)
      .post('/api/listings')
      .set('Cookie', cookie)
      .send(validListing());

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.listing.title).toBe('Spacious private room in Hinjawadi');
  });

  test('server assigns owner from JWT — not from request body', async () => {
    const cookie = await registerUser();
    const fakeOwner = new mongoose.Types.ObjectId();
    const res = await request(app)
      .post('/api/listings')
      .set('Cookie', cookie)
      .send(validListing({ owner: fakeOwner }));

    expect(res.statusCode).toBe(201);
    expect(res.body.data.listing.owner).not.toBe(fakeOwner.toString());
  });

  test('emergency listing gets expiresAt set server-side', async () => {
    const cookie = await registerUser();
    const res = await request(app)
      .post('/api/listings')
      .set('Cookie', cookie)
      .send(validListing({ isEmergency: true }));

    expect(res.statusCode).toBe(201);
    expect(res.body.data.listing.expiresAt).not.toBeNull();
    const expiresAt = new Date(res.body.data.listing.expiresAt);
    const diff = expiresAt - Date.now();
    // Should be approximately 72 hours (allow ±5 seconds)
    expect(diff).toBeGreaterThan(72 * 60 * 60 * 1000 - 5000);
    expect(diff).toBeLessThan(72 * 60 * 60 * 1000 + 5000);
  });

  test('client-supplied expiresAt is ignored', async () => {
    const cookie = await registerUser();
    const fakeExpiry = new Date(Date.now() + 999 * 60 * 60 * 1000).toISOString();
    const res = await request(app)
      .post('/api/listings')
      .set('Cookie', cookie)
      .send(validListing({ isEmergency: true, expiresAt: fakeExpiry }));

    expect(res.statusCode).toBe(201);
    // expiresAt must be ~72h not ~999h
    const diff = new Date(res.body.data.listing.expiresAt) - Date.now();
    expect(diff).toBeLessThan(73 * 60 * 60 * 1000);
  });

  test('returns 401 without authentication', async () => {
    const res = await request(app).post('/api/listings').send(validListing());
    expect(res.statusCode).toBe(401);
  });

  test('rejects listing with rent below 100', async () => {
    const cookie = await registerUser();
    const res = await request(app)
      .post('/api/listings').set('Cookie', cookie)
      .send(validListing({ monthlyRent: 50 }));
    expect(res.statusCode).toBe(400);
  });

  test('rejects listing without title', async () => {
    const cookie = await registerUser();
    const res = await request(app)
      .post('/api/listings').set('Cookie', cookie)
      .send(validListing({ title: '' }));
    expect(res.statusCode).toBe(400);
  });

  test('rejects invalid listing type', async () => {
    const cookie = await registerUser();
    const res = await request(app)
      .post('/api/listings').set('Cookie', cookie)
      .send(validListing({ listingType: 'penthouse' }));
    expect(res.statusCode).toBe(400);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('GET /api/listings', () => {
  test('returns active listings without auth', async () => {
    const cookie = await registerUser();
    await request(app).post('/api/listings').set('Cookie', cookie).send(validListing());

    const res = await request(app).get('/api/listings');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.listings.length).toBe(1);
  });

  test('filters by city', async () => {
    const cookie = await registerUser();
    await request(app).post('/api/listings').set('Cookie', cookie)
      .send(validListing({ location: { city: 'Mumbai', locality: 'Andheri' } }));
    await request(app).post('/api/listings').set('Cookie', cookie)
      .send(validListing({ title: 'Room in Pune near Wakad area locality', location: { city: 'Pune', locality: 'Wakad' } }));

    const res = await request(app).get('/api/listings?city=Mumbai');
    expect(res.body.data.listings.length).toBe(1);
    expect(res.body.data.listings[0].location.city).toBe('Mumbai');
  });

  test('filters by budget range', async () => {
    const cookie = await registerUser();
    await request(app).post('/api/listings').set('Cookie', cookie)
      .send(validListing({ monthlyRent: 5000 }));
    await request(app).post('/api/listings').set('Cookie', cookie)
      .send(validListing({ monthlyRent: 15000 }));

    const res = await request(app).get('/api/listings?minRent=4000&maxRent=8000');
    expect(res.body.data.listings.length).toBe(1);
    expect(res.body.data.listings[0].monthlyRent).toBe(5000);
  });

  test('returns pagination metadata', async () => {
    const cookie = await registerUser();
    await request(app).post('/api/listings').set('Cookie', cookie).send(validListing());

    const res = await request(app).get('/api/listings?page=1&limit=10');
    expect(res.body.data.pagination).toBeDefined();
    expect(res.body.data.pagination.total).toBe(1);
  });

  test('excludes expired emergency listings', async () => {
    const Listing = require('../models/Listing');
    const cookie = await registerUser();
    // Create an expired listing directly in the DB
    const ownerRes = await request(app).get('/api/auth/me').set('Cookie', cookie);
    await Listing.create({
      owner: ownerRes.body.data.user._id,
      ...validListing(),
      isEmergency: true,
      expiresAt: new Date(Date.now() - 1000), // already expired
    });

    const res = await request(app).get('/api/listings');
    expect(res.body.data.listings.length).toBe(0);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('GET /api/listings/:id', () => {
  test('returns a single listing by ID', async () => {
    const cookie = await registerUser();
    const created = await request(app)
      .post('/api/listings').set('Cookie', cookie).send(validListing());

    const id = created.body.data.listing._id;
    const res = await request(app).get(`/api/listings/${id}`).set('Cookie', cookie);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.listing._id).toBe(id);
  });

  test('returns 400 for invalid ObjectId', async () => {
    const cookie = await registerUser();
    const res = await request(app).get('/api/listings/invalid-id').set('Cookie', cookie);
    expect(res.statusCode).toBe(400);
  });

  test('returns 404 for non-existent listing', async () => {
    const cookie = await registerUser();
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app).get(`/api/listings/${fakeId}`).set('Cookie', cookie);
    expect(res.statusCode).toBe(404);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('PUT /api/listings/:id — ownership', () => {
  test('owner can update their own listing', async () => {
    const cookie = await registerUser();
    const created = await request(app)
      .post('/api/listings').set('Cookie', cookie).send(validListing());
    const id = created.body.data.listing._id;

    const res = await request(app)
      .put(`/api/listings/${id}`).set('Cookie', cookie)
      .send({ title: 'Updated room title near Hinjawadi Pune area' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.listing.title).toBe('Updated room title near Hinjawadi Pune area');
  });

  test('another user cannot update someone else\'s listing', async () => {
    const ownerCookie = await registerUser('owner2@example.com');
    const otherCookie = await registerUser('other2@example.com');

    const created = await request(app)
      .post('/api/listings').set('Cookie', ownerCookie).send(validListing());
    const id = created.body.data.listing._id;

    const res = await request(app)
      .put(`/api/listings/${id}`).set('Cookie', otherCookie)
      .send({ title: 'Hijacked title for testing purpose only' });

    expect(res.statusCode).toBe(403);
  });

  test('update cannot change owner field', async () => {
    const cookie = await registerUser();
    const created = await request(app)
      .post('/api/listings').set('Cookie', cookie).send(validListing());
    const id = created.body.data.listing._id;
    const originalOwner = created.body.data.listing.owner;

    const fakeOwner = new mongoose.Types.ObjectId().toString();
    await request(app)
      .put(`/api/listings/${id}`).set('Cookie', cookie)
      .send({ owner: fakeOwner });

    const fetched = await request(app).get(`/api/listings/${id}`).set('Cookie', cookie);
    expect(fetched.body.data.listing.owner._id || fetched.body.data.listing.owner)
      .toBe(originalOwner._id || originalOwner);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('DELETE /api/listings/:id', () => {
  test('owner can delete their listing', async () => {
    const cookie = await registerUser();
    const created = await request(app)
      .post('/api/listings').set('Cookie', cookie).send(validListing());
    const id = created.body.data.listing._id;

    const res = await request(app).delete(`/api/listings/${id}`).set('Cookie', cookie);
    expect(res.statusCode).toBe(200);
  });

  test('another user cannot delete someone else\'s listing', async () => {
    const ownerCookie = await registerUser('del-owner@example.com');
    const otherCookie = await registerUser('del-other@example.com');

    const created = await request(app)
      .post('/api/listings').set('Cookie', ownerCookie).send(validListing());
    const id = created.body.data.listing._id;

    const res = await request(app).delete(`/api/listings/${id}`).set('Cookie', otherCookie);
    expect(res.statusCode).toBe(403);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('GET /api/listings — search and filters', () => {
  test('search by keyword in title returns matching listings', async () => {
    const cookie = await registerUser('search@example.com');
    await request(app).post('/api/listings').set('Cookie', cookie)
      .send(validListing({ title: 'Cozy furnished room near Wakad bridge Pune' }));
    await request(app).post('/api/listings').set('Cookie', cookie)
      .send(validListing({ title: 'Spacious private room in Hinjawadi IT area' }));

    const res = await request(app).get('/api/listings?search=Wakad');
    expect(res.body.data.listings.length).toBe(1);
    expect(res.body.data.listings[0].title).toMatch(/Wakad/i);
  });

  test('search with no matches returns empty array', async () => {
    const cookie = await registerUser('search2@example.com');
    await request(app).post('/api/listings').set('Cookie', cookie)
      .send(validListing());

    const res = await request(app).get('/api/listings?search=nonexistentkeyword');
    expect(res.body.data.listings.length).toBe(0);
  });

  test('filters by listing type', async () => {
    const cookie = await registerUser('type@example.com');
    await request(app).post('/api/listings').set('Cookie', cookie)
      .send(validListing({ listingType: 'shared-room' }));
    await request(app).post('/api/listings').set('Cookie', cookie)
      .send(validListing({ listingType: 'entire-flat' }));

    const res = await request(app).get('/api/listings?listingType=shared-room');
    expect(res.body.data.listings.length).toBe(1);
    expect(res.body.data.listings[0].listingType).toBe('shared-room');
  });

  test('sorts by rent ascending', async () => {
    const cookie = await registerUser('sort@example.com');
    await request(app).post('/api/listings').set('Cookie', cookie)
      .send(validListing({ monthlyRent: 15000 }));
    await request(app).post('/api/listings').set('Cookie', cookie)
      .send(validListing({ monthlyRent: 7000 }));

    const res = await request(app).get('/api/listings?sort=rent-asc');
    expect(res.body.data.listings[0].monthlyRent).toBe(7000);
    expect(res.body.data.listings[1].monthlyRent).toBe(15000);
  });

  test('pagination returns correct page and limit', async () => {
    const cookie = await registerUser('page@example.com');
    for (let i = 0; i < 5; i++) {
      await request(app).post('/api/listings').set('Cookie', cookie).send(validListing());
    }

    const res = await request(app).get('/api/listings?page=1&limit=3');
    expect(res.body.data.listings.length).toBe(3);
    expect(res.body.data.pagination.totalPages).toBe(2);
    expect(res.body.data.pagination.hasNext).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
describe('GET /api/listings/my-listings', () => {
  test('returns only the authenticated user\'s listings', async () => {
    const ownerCookie = await registerUser('mine@example.com');
    const otherCookie = await registerUser('theirs@example.com');

    await request(app).post('/api/listings').set('Cookie', ownerCookie).send(validListing());
    await request(app).post('/api/listings').set('Cookie', otherCookie).send(validListing());

    const res = await request(app).get('/api/listings/my-listings').set('Cookie', ownerCookie);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.listings.length).toBe(1);
  });
});
