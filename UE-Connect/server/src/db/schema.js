import db from './connection.js';

// Allowed values, shared with the validation code.
export const CATEGORIES = ['Study', 'Sports', 'Food', 'Fitness', 'Gaming', 'Social'];
export const CLASS_YEARS = ['First-year', 'Sophomore', 'Junior', 'Senior', 'Graduate'];

const list = (values) => values.map((value) => `'${value}'`).join(', ');

// Tables for the data identified in Milestone 1.
// "IF NOT EXISTS" makes this safe to run every time the server starts.
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL CHECK (length(trim(name)) > 0),
    email       TEXT    NOT NULL UNIQUE,
    class_year  TEXT    NOT NULL CHECK (class_year IN (${list(CLASS_YEARS)})),
    major       TEXT    NOT NULL DEFAULT '',
    bio         TEXT    NOT NULL DEFAULT '',
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS activities (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    title             TEXT    NOT NULL CHECK (length(title) BETWEEN 1 AND 60),
    category          TEXT    NOT NULL CHECK (category IN (${list(CATEGORIES)})),
    date              TEXT    NOT NULL,  -- YYYY-MM-DD
    time              TEXT    NOT NULL,  -- HH:MM (24-hour)
    location          TEXT    NOT NULL CHECK (length(location) BETWEEN 1 AND 100),
    description       TEXT    NOT NULL CHECK (length(description) BETWEEN 1 AND 300),
    max_participants  INTEGER NOT NULL CHECK (max_participants BETWEEN 2 AND 50),
    host_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status            TEXT    NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'canceled')),
    created_at        TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at        TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  -- Join table: which students joined which activity (the host is not stored here).
  CREATE TABLE IF NOT EXISTS activity_participants (
    activity_id  INTEGER NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at    TEXT    NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (activity_id, user_id)
  );

  CREATE INDEX IF NOT EXISTS idx_activities_date ON activities(date, time);
  CREATE INDEX IF NOT EXISTS idx_activities_host ON activities(host_id);
  CREATE INDEX IF NOT EXISTS idx_participants_user ON activity_participants(user_id);
`;

export function createSchema() {
  db.exec(SCHEMA);
  migrate();
}

// Small migrations for databases created by an older version of the schema.
function migrate() {
  const userColumns = db.prepare('PRAGMA table_info(users)').all().map((column) => column.name);
  if (!userColumns.includes('major')) {
    db.exec("ALTER TABLE users ADD COLUMN major TEXT NOT NULL DEFAULT ''");
  }
}

// Used by "npm run db:reset" to start over with fresh sample data.
export function dropSchema() {
  db.exec(`
    DROP TABLE IF EXISTS activity_participants;
    DROP TABLE IF EXISTS activities;
    DROP TABLE IF EXISTS users;
  `);
}
