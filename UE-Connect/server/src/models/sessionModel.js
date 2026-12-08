import { createHash, randomBytes } from 'node:crypto';
import db from '../db/connection.js';

const SESSION_DAYS = 7;

// Tokens are only ever stored as a SHA-256 hash.
function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

// Creates a session and returns the token to give to the browser.
export function createSession(userId) {
  const token = randomBytes(32).toString('hex');
  db.prepare(
    `INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, datetime('now', ?))`,
  ).run(hashToken(token), userId, `+${SESSION_DAYS} days`);
  return token;
}

// Returns the user id for a valid, unexpired token (or null).
export function findSessionUserId(token) {
  const row = db
    .prepare(`SELECT user_id FROM sessions WHERE token_hash = ? AND expires_at > datetime('now')`)
    .get(hashToken(token));
  return row ? row.user_id : null;
}

export function deleteSession(token) {
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
}
