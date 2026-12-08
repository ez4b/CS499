// Shared setup for the API tests (not a test file itself).
//
// Each test file calls startTestServer(), which:
//   1. points DB_FILE at a new temporary folder, so the real data/ue-connect.db is never touched,
//   2. loads the app, creates the tables and sample data, and starts it on a free port,
//   3. returns api(), which sends real HTTP requests signed in as a sample student.
// stop() closes everything and deletes the temporary folder.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export async function startTestServer(name) {
  const tempDir = mkdtempSync(join(tmpdir(), `ue-connect-${name}-`));
  process.env.DB_FILE = join(tempDir, 'test.db');

  // Imported only now, so the app opens the temporary database.
  const { default: app } = await import('../src/app.js');
  const { initDatabase } = await import('../src/db/init.js');
  const { default: db } = await import('../src/db/connection.js');
  const { DEMO_PASSWORD } = await import('../src/db/seed.js');

  initDatabase();
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const baseUrl = `http://localhost:${server.address().port}/api`;

  async function send(method, path, { body, token } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await response.text();
    return { status: response.status, body: text ? JSON.parse(text) : null };
  }

  // Signs each sample student in once (with the real login route) and reuses the token.
  const tokens = {};
  async function tokenFor(userId) {
    if (!tokens[userId]) {
      const { email } = db.prepare('SELECT email FROM users WHERE id = ?').get(userId);
      const login = await send('POST', '/auth/login', { body: { email, password: DEMO_PASSWORD } });
      tokens[userId] = login.body.token;
    }
    return tokens[userId];
  }

  // api('GET', '/activities')                 -> as student 1
  // api('POST', '/activities/1/join', { userId: 2, body })  -> as student 2
  // api('GET', '/activities', { userId: null })  -> not signed in
  async function api(method, path, { body, userId = 1 } = {}) {
    const token = userId === null ? null : await tokenFor(userId);
    return send(method, path, { body, token });
  }

  function stop() {
    server.close();
    db.close();
    rmSync(tempDir, { recursive: true, force: true });
  }

  return { api, send, db, baseUrl, DEMO_PASSWORD, stop };
}
