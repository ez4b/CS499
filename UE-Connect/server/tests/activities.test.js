// API tests for the activities endpoints.
// Run with: npm test
// Each run uses a fresh temporary SQLite file, so your real data/ue-connect.db is never touched.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const tempDir = mkdtempSync(join(tmpdir(), 'ue-connect-test-'));
process.env.DB_FILE = join(tempDir, 'test.db');
process.env.DEMO_USER_ID = '1';

// Import after DB_FILE is set so the app opens the temporary database.
const { default: app } = await import('../src/app.js');
const { initDatabase } = await import('../src/db/init.js');
const { default: db } = await import('../src/db/connection.js');
const { daysFromToday } = await import('../src/utils/dates.js');

let server;
let baseUrl;

// Small helper: sends a request as a given demo user and returns { status, body }.
async function api(method, path, { body, userId = 1 } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Demo-User-Id': String(userId) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
}

const validActivity = () => ({
  title: 'Test Chess Night',
  category: 'Social',
  date: daysFromToday(3),
  time: '18:30',
  location: 'Hale Hall',
  description: 'Bring a board if you have one.',
  maxParticipants: 3,
});

before(async () => {
  initDatabase();
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://localhost:${server.address().port}/api`;
});

after(() => {
  server.close();
  db.close();
  rmSync(tempDir, { recursive: true, force: true });
});

describe('health and reading data', () => {
  test('GET /health reports the database is connected', async () => {
    const { status, body } = await api('GET', '/health');
    assert.equal(status, 200);
    assert.equal(body.database, 'ok');
  });

  test('GET /activities returns seeded activities with host and participants', async () => {
    const { status, body } = await api('GET', '/activities');
    assert.equal(status, 200);
    assert.equal(body.length, 13); // 10 activities + 3 campus events
    const basketball = body.find((a) => a.title === 'Basketball Night');
    assert.equal(basketball.host.name, 'Roman Sanders');
    assert.equal(basketball.host.major, 'Exercise Science');
    assert.equal(basketball.participants.length, 2);
    assert.equal(basketball.going, 3);
    assert.equal(basketball.spotsLeft, 3);
    assert.equal(basketball.maxParticipants, 6);
  });

  test('GET /activities supports category and search filters', async () => {
    const sports = await api('GET', '/activities?category=Sports');
    assert.ok(sports.body.every((a) => a.category === 'Sports'));
    const search = await api('GET', '/activities?search=library');
    assert.ok(search.body.length >= 1);
    assert.ok(search.body.every((a) => /library/i.test(a.title + a.location + a.description)));
    assert.equal((await api('GET', '/activities?status=bogus')).status, 400);
  });

  test('GET /activities/:id returns one activity, 404 if missing, 400 if invalid', async () => {
    assert.equal((await api('GET', '/activities/1')).body.id, 1);
    assert.equal((await api('GET', '/activities/9999')).status, 404);
    assert.equal((await api('GET', '/activities/abc')).status, 400);
  });

  test('unknown routes return a JSON 404', async () => {
    const { status, body } = await api('GET', '/nope');
    assert.equal(status, 404);
    assert.ok(body.error);
  });
});

describe('creating and editing', () => {
  let created;

  test('POST /activities creates a record hosted by the demo user', async () => {
    const { status, body } = await api('POST', '/activities', { body: validActivity() });
    assert.equal(status, 201);
    assert.equal(body.title, 'Test Chess Night');
    assert.equal(body.host.id, 1);
    assert.equal(body.status, 'active');
    created = body;

    // It is really stored: it shows up in a fresh GET.
    const list = await api('GET', '/activities');
    assert.ok(list.body.some((a) => a.id === created.id));
  });

  test('POST /activities rejects invalid input with field errors', async () => {
    const { status, body } = await api('POST', '/activities', {
      body: { ...validActivity(), title: '', maxParticipants: 99, date: '2000-01-01' },
    });
    assert.equal(status, 400);
    assert.ok(body.details.title);
    assert.ok(body.details.maxParticipants);
    assert.ok(body.details.date);
  });

  test('POST with malformed JSON returns 400', async () => {
    const response = await fetch(`${baseUrl}/activities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{not json',
    });
    assert.equal(response.status, 400);
  });

  test('PATCH /activities/:id updates only the sent fields', async () => {
    const { status, body } = await api('PATCH', `/activities/${created.id}`, {
      body: { title: 'Chess & Checkers', maxParticipants: 4 },
    });
    assert.equal(status, 200);
    assert.equal(body.title, 'Chess & Checkers');
    assert.equal(body.maxParticipants, 4);
    assert.equal(body.location, 'Hale Hall');
  });

  test('PATCH is only allowed for the host', async () => {
    const { status } = await api('PATCH', `/activities/${created.id}`, {
      body: { title: 'Hijacked' },
      userId: 2,
    });
    assert.equal(status, 403);
  });

  test('PATCH with invalid values returns 400', async () => {
    const { status } = await api('PATCH', `/activities/${created.id}`, { body: { category: 'Nap' } });
    assert.equal(status, 400);
  });
});

describe('joining and leaving', () => {
  let activityId;

  before(async () => {
    // Limit 3 = host + 2 participants.
    const { body } = await api('POST', '/activities', { body: { ...validActivity(), title: 'Small Group' } });
    activityId = body.id;
  });

  test('POST /join adds the user and updates the count', async () => {
    const { status, body } = await api('POST', `/activities/${activityId}/join`, { userId: 2 });
    assert.equal(status, 201);
    assert.equal(body.going, 2);
    assert.ok(body.participants.some((p) => p.id === 2));
  });

  test('duplicate joins are rejected', async () => {
    const { status } = await api('POST', `/activities/${activityId}/join`, { userId: 2 });
    assert.equal(status, 409);
  });

  test('the host cannot join their own activity', async () => {
    const { status } = await api('POST', `/activities/${activityId}/join`, { userId: 1 });
    assert.equal(status, 409);
  });

  test('the participant limit cannot be exceeded', async () => {
    assert.equal((await api('POST', `/activities/${activityId}/join`, { userId: 3 })).status, 201);
    const full = await api('POST', `/activities/${activityId}/join`, { userId: 4 });
    assert.equal(full.status, 409);
    assert.match(full.body.error, /full/i);
    const { body } = await api('GET', `/activities/${activityId}`);
    assert.equal(body.going, 3);
    assert.equal(body.spotsLeft, 0);
  });

  test('PATCH cannot lower the limit below the people already going', async () => {
    const { status } = await api('PATCH', `/activities/${activityId}`, { body: { maxParticipants: 2 } });
    assert.equal(status, 409);
  });

  test('DELETE /join removes the user', async () => {
    const { status, body } = await api('DELETE', `/activities/${activityId}/join`, { userId: 3 });
    assert.equal(status, 200);
    assert.equal(body.going, 2);
    const again = await api('DELETE', `/activities/${activityId}/join`, { userId: 3 });
    assert.equal(again.status, 404);
  });
});

describe('campus events (category Event)', () => {
  // A campus event: same fields as an activity, but no maxParticipants.
  const event = () => {
    const { maxParticipants: _unusedLimit, ...rest } = validActivity();
    return { ...rest, title: 'Open Mic Night', category: 'Event' };
  };

  test('an Event is created without a spot limit', async () => {
    const { status, body } = await api('POST', '/activities', { body: { ...event(), maxParticipants: null } });
    assert.equal(status, 201);
    assert.equal(body.category, 'Event');
    assert.equal(body.maxParticipants, null);
    assert.equal(body.spotsLeft, null);
  });

  test('anyone can join an Event, with no limit', async () => {
    const { body: created } = await api('POST', '/activities', { body: event() });
    for (const userId of [2, 3, 4, 5, 6]) {
      assert.equal((await api('POST', `/activities/${created.id}/join`, { userId })).status, 201);
    }
    const { body } = await api('GET', `/activities/${created.id}`);
    assert.equal(body.going, 6);
  });

  test('an Event cannot have a spot limit, and other activities must have one', async () => {
    const withLimit = await api('POST', '/activities', { body: { ...event(), maxParticipants: 5 } });
    assert.equal(withLimit.status, 400);
    assert.ok(withLimit.body.details.maxParticipants);

    const noLimit = await api('POST', '/activities', { body: { ...validActivity(), maxParticipants: null } });
    assert.equal(noLimit.status, 400);

    const { body: created } = await api('POST', '/activities', { body: event() });
    const toSports = await api('PATCH', `/activities/${created.id}`, { body: { category: 'Sports' } });
    assert.equal(toSports.status, 400);
    const fixed = await api('PATCH', `/activities/${created.id}`, { body: { category: 'Sports', maxParticipants: 8 } });
    assert.equal(fixed.status, 200);
    assert.equal(fixed.body.maxParticipants, 8);
  });
});

describe('canceling', () => {
  test('DELETE /activities/:id cancels (soft delete) and blocks further changes', async () => {
    const { body: created } = await api('POST', '/activities', { body: validActivity() });

    assert.equal((await api('DELETE', `/activities/${created.id}`, { userId: 2 })).status, 403);

    const { status, body } = await api('DELETE', `/activities/${created.id}`);
    assert.equal(status, 200);
    assert.equal(body.status, 'canceled');

    assert.equal((await api('DELETE', `/activities/${created.id}`)).status, 409);
    assert.equal((await api('POST', `/activities/${created.id}/join`, { userId: 2 })).status, 409);
    assert.equal((await api('PATCH', `/activities/${created.id}`, { body: { title: 'x' } })).status, 409);

    const active = await api('GET', '/activities?status=active');
    assert.ok(!active.body.some((a) => a.id === created.id));
  });

  test('foreign keys are enforced by SQLite', () => {
    assert.throws(() =>
      db.prepare('INSERT INTO activity_participants (activity_id, user_id) VALUES (?, ?)').run(1, 9999),
    );
  });
});
