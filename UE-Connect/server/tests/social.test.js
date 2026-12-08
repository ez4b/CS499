// API tests for accounts, profiles, settings, connections, messages, and notifications.
// Run with: npm test  (uses its own temporary SQLite file)
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const tempDir = mkdtempSync(join(tmpdir(), 'ue-connect-social-'));
process.env.DB_FILE = join(tempDir, 'test.db');

const { default: app } = await import('../src/app.js');
const { initDatabase } = await import('../src/db/init.js');
const { default: db } = await import('../src/db/connection.js');

let server;
let baseUrl;

async function api(method, path, { body, userId = 1 } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Demo-User-Id': String(userId) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
}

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

describe('demo sign-in and accounts', () => {
  test('login finds an account by UE email', async () => {
    const { status, body } = await api('POST', '/auth/login', { body: { email: 'RS001@evansville.edu' } });
    assert.equal(status, 200);
    assert.equal(body.user.name, 'Roman Sanders');
    assert.deepEqual(body.user.interests, ['Basketball', 'Fitness', 'Running']);
    assert.equal(body.settings.showInterests, true);
  });

  test('login rejects non-UE emails and unknown accounts', async () => {
    assert.equal((await api('POST', '/auth/login', { body: { email: 'a@gmail.com' } })).status, 400);
    assert.equal((await api('POST', '/auth/login', { body: { email: 'nobody@evansville.edu' } })).status, 404);
  });

  test('register creates a student; duplicates and bad input are rejected', async () => {
    const created = await api('POST', '/auth/register', {
      body: { name: 'New Student', email: 'ns999@evansville.edu', classYear: 'First-year', major: 'History', interests: ['Movies'] },
    });
    assert.equal(created.status, 201);
    assert.deepEqual(created.body.user.interests, ['Movies']);
    const again = await api('POST', '/auth/register', {
      body: { name: 'Copy', email: 'ns999@evansville.edu', classYear: 'Senior', major: '' },
    });
    assert.equal(again.status, 409);
    const bad = await api('POST', '/auth/register', {
      body: { name: '', email: 'x@yahoo.com', classYear: 'Freshman', interests: ['Skydiving'] },
    });
    assert.equal(bad.status, 400);
    assert.ok(bad.body.details.name && bad.body.details.email && bad.body.details.classYear && bad.body.details.interests);
  });
});

describe('profiles and settings', () => {
  test('PATCH /users/me saves profile fields and interests', async () => {
    const { status, body } = await api('PATCH', '/users/me', {
      body: { major: 'Computer Science & Math', interests: ['Coding', 'Running'] },
    });
    assert.equal(status, 200);
    assert.equal(body.major, 'Computer Science & Math');
    assert.deepEqual(body.interests, ['Coding', 'Running']);
    assert.equal((await api('PATCH', '/users/me', { body: { classYear: 'Alumni' } })).status, 400);
  });

  test('privacy settings change what others can see', async () => {
    await api('PATCH', '/users/me/settings', { userId: 2, body: { showInterests: false, showInDiscovery: false } });
    const profile = await api('GET', '/users/2');
    assert.deepEqual(profile.body.interests, []);
    assert.equal(profile.body.interestsHidden, true);
    const directory = await api('GET', '/users');
    assert.ok(!directory.body.some((u) => u.id === 2));
    await api('PATCH', '/users/me/settings', { userId: 2, body: { showInterests: true, showInDiscovery: true } });
  });

  test('settings reject unknown keys and non-boolean values', async () => {
    assert.equal((await api('PATCH', '/users/me/settings', { body: { darkMode: true } })).status, 400);
    assert.equal((await api('PATCH', '/users/me/settings', { body: { newMessages: 'yes' } })).status, 400);
  });
});

describe('connections', () => {
  test('send, see as pending/incoming, accept, then remove', async () => {
    const sent = await api('POST', '/connections', { body: { userId: 3 } });
    assert.equal(sent.status, 201);
    assert.equal((await api('POST', '/connections', { body: { userId: 3 } })).status, 409);

    const mine = await api('GET', '/connections');
    assert.equal(mine.body.find((c) => c.userId === 3).status, 'pending');
    const theirs = await api('GET', '/connections', { userId: 3 });
    assert.equal(theirs.body.find((c) => c.userId === 1).status, 'incoming');

    // Kofi got a notification and accepts
    const kofiNotes = await api('GET', '/notifications', { userId: 3 });
    assert.ok(kofiNotes.body.notifications.some((n) => n.type === 'connection_request' && n.actorId === 1));
    assert.equal((await api('POST', '/connections/1/accept', { userId: 3 })).status, 200);
    assert.equal((await api('GET', '/users/3')).body.connectionStatus, 'connected');
    const myNotes = await api('GET', '/notifications');
    assert.ok(myNotes.body.notifications.some((n) => n.type === 'connection_accepted' && n.actorId === 3));

    assert.equal((await api('DELETE', '/connections/3')).status, 200);
    assert.equal((await api('DELETE', '/connections/3')).status, 404);
  });

  test('declining an incoming request and invalid targets', async () => {
    // Seed: Maya (7) sent user 1 a request
    assert.equal((await api('GET', '/connections')).body.find((c) => c.userId === 7).status, 'incoming');
    assert.equal((await api('DELETE', '/connections/7')).status, 200);
    assert.equal((await api('POST', '/connections', { body: { userId: 1 } })).status, 400);
    assert.equal((await api('POST', '/connections', { body: { userId: 999 } })).status, 404);
  });
});

describe('messages', () => {
  test('direct messages are stored and notify the recipient', async () => {
    const sent = await api('POST', '/conversations/direct/4', { body: { text: 'See you at Study Night!' } });
    assert.equal(sent.status, 201);
    const thread = await api('GET', '/conversations/direct/4');
    assert.equal(thread.body.messages.at(-1).text, 'See you at Study Night!');
    const emma = await api('GET', '/notifications', { userId: 4 });
    assert.ok(emma.body.notifications.some((n) => n.type === 'message' && n.actorId === 1));
    assert.equal((await api('POST', '/conversations/direct/4', { body: { text: '   ' } })).status, 400);
  });

  test('direct messages respect "Allow direct messages"', async () => {
    await api('PATCH', '/users/me/settings', { userId: 9, body: { allowDirectMessages: false } });
    assert.equal((await api('POST', '/conversations/direct/9', { body: { text: 'Hi' } })).status, 403);
  });

  test('campus events have no group chat', async () => {
    const events = (await api('GET', '/activities?category=Event')).body;
    assert.equal(events.length, 3);
    assert.equal((await api('GET', `/conversations/activity/${events[0].id}`, { userId: events[0].host.id })).status, 404);
  });

  test('group chats are only for the host and participants', async () => {
    // Activity 1 (Basketball Night): host 2, participants 5 and 3
    assert.equal((await api('GET', '/conversations/activity/1')).status, 403);
    assert.equal((await api('POST', '/activities/1/join')).status, 201);
    const chat = await api('GET', '/conversations/activity/1');
    assert.equal(chat.status, 200);
    assert.equal(chat.body.messages.length, 4);
    assert.equal((await api('POST', '/conversations/activity/1', { body: { text: 'Count me in!' } })).status, 201);

    const list = await api('GET', '/conversations');
    assert.ok(list.body.some((c) => c.id === 'activity-1' && c.lastMessage.text === 'Count me in!'));
    assert.ok(list.body.some((c) => c.id === 'dm-4'));
  });
});

describe('notifications', () => {
  test('joining, editing, and canceling notify the right people', async () => {
    // The host (Roman, 2) was told that user 1 joined Basketball Night in the previous test.
    const host = await api('GET', '/notifications', { userId: 2 });
    assert.ok(host.body.notifications.some((n) => n.type === 'activity_joined' && n.activityId === 1));

    // Roman edits and cancels -> user 1 (a participant) is notified both times.
    await api('PATCH', '/activities/1', { userId: 2, body: { time: '19:30' } });
    await api('DELETE', '/activities/1', { userId: 2 });
    const mine = await api('GET', '/notifications');
    const types = mine.body.notifications.filter((n) => n.activityId === 1).map((n) => n.type);
    assert.ok(types.includes('activity_updated'));
    assert.ok(types.includes('activity_canceled'));
  });

  test('notification preferences are respected', async () => {
    await api('PATCH', '/users/me/settings', { userId: 8, body: { connectRequests: false } });
    await api('POST', '/connections', { userId: 9, body: { userId: 8 } });
    const jordan = await api('GET', '/notifications', { userId: 8 });
    assert.ok(!jordan.body.notifications.some((n) => n.type === 'connection_request'));
  });

  test('read / unread, mark all read, and clear', async () => {
    const { body } = await api('GET', '/notifications');
    assert.ok(body.unreadCount > 0);
    const first = body.notifications[0];
    const afterOne = await api('PATCH', `/notifications/${first.id}`, { body: { read: true } });
    assert.equal(afterOne.body.unreadCount, body.unreadCount - 1);
    assert.equal((await api('PATCH', `/notifications/${first.id}`, { userId: 2, body: { read: true } })).status, 404);
    assert.equal((await api('POST', '/notifications/read-all')).body.unreadCount, 0);
    assert.equal((await api('DELETE', '/notifications')).body.notifications.length, 0);
  });
});
