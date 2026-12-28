const assert = require('node:assert/strict');
const { after, before, beforeEach, test } = require('node:test');

const { createApp } = require('../src/app');

const VALID_PROFILE = {
  age: 22,
  gender: 'male',
  height_cm: 175,
  weight_kg: 60,
  activity_level: 'moderate',
  dietary_preference: 'Normal',
  weight_goal: 'maintain',
  prefer_local_food: false,
  allergies: ['peanuts', 'shellfish'],
  halal_only: true,
};

const rows = new Map();
let failWith = null;
let server;
let url;

// Stand-in for Clerk: the bearer token is the user ID.
const app = createApp({
  authMiddleware: (req, res, next) => next(),
  getUserId: (req) => req.get('authorization')?.replace('Bearer ', ''),
  getUserEmail: async (userId) => `${userId}@example.com`,
  profileStore: {
    findByClerkId: async (id) => {
      if (failWith) throw failWith;
      return rows.get(id) ?? null;
    },
    save: async (profile) => {
      if (failWith) throw failWith;
      rows.set(profile.clerk_id, profile);
      return profile;
    },
  },
});

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  url = `http://127.0.0.1:${server.address().port}/api/user-profile/me`;
});
after(() => server.close());
beforeEach(() => {
  rows.clear();
  failWith = null;
});

const get = (user) =>
  fetch(url, { headers: user ? { Authorization: `Bearer ${user}` } : {} });
const put = (user, body) =>
  fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...(user ? { Authorization: `Bearer ${user}` } : {}),
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

test('requests without a signed-in user get 401', async () => {
  assert.equal((await get()).status, 401);
  assert.equal((await put(undefined, VALID_PROFILE)).status, 401);
  assert.equal(rows.size, 0);
});

test('a new user has no profile yet', async () => {
  const response = await get('alice');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { profile: null });
});

test('a saved profile can be read back', async () => {
  assert.equal((await put('alice', VALID_PROFILE)).status, 200);
  const { profile } = await (await get('alice')).json();
  assert.deepEqual(profile, {
    ...VALID_PROFILE,
    clerk_id: 'alice',
    email: 'alice@example.com',
  });
});

test('users cannot read or overwrite another profile', async () => {
  await put('alice', VALID_PROFILE);
  await put('mallory', {
    ...VALID_PROFILE,
    age: 50,
    clerk_id: 'alice',
    email: 'alice@example.com',
  });

  assert.equal(rows.get('alice').age, 22);
  assert.equal(rows.get('mallory').email, 'mallory@example.com');
  const { profile } = await (await get('bob')).json();
  assert.equal(profile, null);
});

for (const [name, change] of [
  ['age below the limit', { age: 15 }],
  ['a fractional age', { age: 22.5 }],
  ['height as text', { height_cm: '175' }],
  ['weight above the limit', { weight_kg: 301 }],
  ['an unknown diet', { dietary_preference: 'keto' }],
  ['a missing goal', { weight_goal: undefined }],
  ['a non-boolean food preference', { prefer_local_food: 'yes' }],
  ['a non-boolean halal choice', { halal_only: undefined }],
  ['an unknown allergy', { allergies: ['peanuts', 'dust'] }],
  ['missing allergies', { allergies: undefined }],
  ['allergies that are not a list', { allergies: 'peanuts' }],
]) {
  test(`rejects ${name}`, async () => {
    const response = await put('alice', { ...VALID_PROFILE, ...change });
    assert.equal(response.status, 400);
    assert.equal((await response.json()).details.length, 1);
    assert.equal(rows.size, 0);
  });
}

test('allergies can be empty, and duplicates are dropped', async () => {
  await put('alice', { ...VALID_PROFILE, allergies: [] });
  assert.deepEqual(rows.get('alice').allergies, []);
  await put('alice', { ...VALID_PROFILE, allergies: ['milk', 'milk'] });
  assert.deepEqual(rows.get('alice').allergies, ['milk']);
});

test('rejects malformed JSON', async () => {
  assert.equal((await put('alice', '{')).status, 400);
});

test('an email used by another profile returns 409', async () => {
  failWith = Object.assign(new Error('duplicate key'), { code: '23505' });
  assert.equal((await put('alice', VALID_PROFILE)).status, 409);
});

test('each user has their own rate limit', async () => {
  const headers = { Authorization: 'Bearer busy', 'X-Forwarded-For': '203.0.113.1' };
  for (let i = 0; i < 60; i += 1) {
    assert.equal((await fetch(url, { headers })).status, 200);
  }
  assert.equal((await fetch(url, { headers })).status, 429);
  assert.equal((await get('calm')).status, 200);
});

test('server errors do not leak details', async (t) => {
  t.mock.method(console, 'error', () => {});
  failWith = new Error('secret database detail');
  const response = await get('alice');
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: 'Something went wrong' });
});
