import db, { transaction } from '../db/connection.js';
import { SETTING_DEFAULTS } from '../db/settings.js';

function interestsOf(userId) {
  return db
    .prepare('SELECT interest FROM user_interests WHERE user_id = ? ORDER BY rowid')
    .all(userId)
    .map((row) => row.interest);
}

function toUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    classYear: row.class_year,
    major: row.major,
    bio: row.bio,
    interests: interestsOf(row.id),
    createdAt: row.created_at,
  };
}

const SELECT_USER = 'SELECT id, name, email, class_year, major, bio, created_at FROM users';

// Full account (used for the signed-in student).
export function findUserById(id) {
  const row = db.prepare(`${SELECT_USER} WHERE id = ?`).get(id);
  return row ? toUser(row) : null;
}

// Only used by sign-in. The hash is never sent to the browser.
export function findPasswordHash(userId) {
  return db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId)?.password_hash || null;
}

export function findUserByEmail(email) {
  const row = db.prepare(`${SELECT_USER} WHERE lower(email) = lower(?)`).get(email);
  return row ? toUser(row) : null;
}

// ---------- Settings ----------

// All settings for a user: defaults, overridden by anything stored in user_settings.
export function getSettings(userId) {
  const settings = { ...SETTING_DEFAULTS };
  const rows = db.prepare('SELECT setting_key, enabled FROM user_settings WHERE user_id = ?').all(userId);
  for (const row of rows) {
    if (row.setting_key in settings) settings[row.setting_key] = row.enabled === 1;
  }
  return settings;
}

export function getSetting(userId, key) {
  return getSettings(userId)[key];
}

export function saveSettings(userId, changes) {
  const upsert = db.prepare(`
    INSERT INTO user_settings (user_id, setting_key, enabled) VALUES (?, ?, ?)
    ON CONFLICT (user_id, setting_key) DO UPDATE SET enabled = excluded.enabled
  `);
  transaction(() => {
    for (const [key, enabled] of Object.entries(changes)) upsert.run(userId, key, enabled ? 1 : 0);
  });
}

// ---------- Public profiles ----------

// What another student is allowed to see, based on the owner's privacy settings.
export function toPublicProfile(user) {
  const settings = getSettings(user.id);
  return {
    id: user.id,
    name: user.name,
    classYear: user.classYear,
    major: user.major,
    bio: user.bio,
    interests: settings.showInterests ? user.interests : [],
    interestsHidden: !settings.showInterests,
    acceptsDirectMessages: settings.allowDirectMessages,
    showJoinedActivities: settings.showJoinedActivities,
  };
}

// Students shown in People search. Students who turned off "Show profile in
// discovery" are left out (except yourself).
export function findDirectory(viewerId) {
  return db
    .prepare(`${SELECT_USER} ORDER BY name`)
    .all()
    .map(toUser)
    .filter((user) => user.id === viewerId || getSetting(user.id, 'showInDiscovery'))
    .map((user) => (user.id === viewerId ? user : toPublicProfile(user)));
}

// ---------- Create / update ----------

export function createUser({ name, email, classYear, major, bio = '', interests = [], passwordHash }) {
  return transaction(() => {
    const { lastInsertRowid } = db
      .prepare('INSERT INTO users (name, email, class_year, major, bio, password_hash) VALUES (?, ?, ?, ?, ?, ?)')
      .run(name, email, classYear, major, bio, passwordHash);
    replaceInterests(Number(lastInsertRowid), interests);
    return Number(lastInsertRowid);
  });
}

const COLUMN_FOR_FIELD = { name: 'name', classYear: 'class_year', major: 'major', bio: 'bio' };

export function updateUser(id, changes) {
  transaction(() => {
    const fields = Object.keys(changes).filter((field) => COLUMN_FOR_FIELD[field]);
    if (fields.length > 0) {
      const setClause = fields.map((field) => `${COLUMN_FOR_FIELD[field]} = ?`).join(', ');
      db.prepare(`UPDATE users SET ${setClause} WHERE id = ?`).run(...fields.map((f) => changes[f]), id);
    }
    if (changes.interests) replaceInterests(id, changes.interests);
  });
}

function replaceInterests(userId, interests) {
  db.prepare('DELETE FROM user_interests WHERE user_id = ?').run(userId);
  const insert = db.prepare('INSERT INTO user_interests (user_id, interest) VALUES (?, ?)');
  for (const interest of interests) insert.run(userId, interest);
}
