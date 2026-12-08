import db from './connection.js';

// Allowed values, shared with the validation code.
// 'Event' is for campus events: they have no spot limit (max_participants is NULL).
export const CATEGORIES = ['Study', 'Sports', 'Food', 'Fitness', 'Gaming', 'Social', 'Event'];
export const CLASS_YEARS = ['First-year', 'Sophomore', 'Junior', 'Senior', 'Graduate'];
export const INTERESTS = [
  'Basketball',
  'Soccer',
  'Ping pong',
  'Coding',
  'Study groups',
  'Fitness',
  'Running',
  'Food',
  'Gaming',
  'Movies',
];
export const NOTIFICATION_TYPES = [
  'activity_joined',
  'activity_left',
  'activity_updated',
  'activity_canceled',
  'message',
  'connection_request',
  'connection_accepted',
];

const list = (values) => values.map((value) => `'${value}'`).join(', ');

// The activities table, as a function so the migration below can build a new copy.
function activitiesTable(name) {
  return `
  CREATE TABLE IF NOT EXISTS ${name} (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    title             TEXT    NOT NULL CHECK (length(title) BETWEEN 1 AND 60),
    category          TEXT    NOT NULL CHECK (category IN (${list(CATEGORIES)})),
    date              TEXT    NOT NULL,  -- YYYY-MM-DD
    time              TEXT    NOT NULL,  -- HH:MM (24-hour)
    location          TEXT    NOT NULL CHECK (length(location) BETWEEN 1 AND 100),
    description       TEXT    NOT NULL CHECK (length(description) BETWEEN 1 AND 300),
    max_participants  INTEGER CHECK (max_participants BETWEEN 2 AND 50),  -- NULL = no limit (campus events)
    host_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status            TEXT    NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'canceled')),
    created_at        TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at        TEXT    NOT NULL DEFAULT (datetime('now')),
    -- Only campus events have no spot limit; every other activity must have one.
    CHECK ((category = 'Event') = (max_participants IS NULL))
  );`;
}

const ACTIVITY_INDEXES = `
  CREATE INDEX IF NOT EXISTS idx_activities_date ON activities(date, time);
  CREATE INDEX IF NOT EXISTS idx_activities_host ON activities(host_id);
`;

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

${activitiesTable("activities")}

  -- Join table: which students joined which activity (the host is not stored here).
  CREATE TABLE IF NOT EXISTS activity_participants (
    activity_id  INTEGER NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at    TEXT    NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (activity_id, user_id)
  );

  -- Interests each student picked (Milestone 1: "user interests").
  CREATE TABLE IF NOT EXISTS user_interests (
    user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    interest  TEXT    NOT NULL CHECK (interest IN (${list(INTERESTS)})),
    PRIMARY KEY (user_id, interest)
  );

  -- Privacy and notification preferences. Only settings a student changed are
  -- stored; everything else uses the defaults in db/settings.js.
  CREATE TABLE IF NOT EXISTS user_settings (
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    setting_key  TEXT    NOT NULL,
    enabled      INTEGER NOT NULL CHECK (enabled IN (0, 1)),
    PRIMARY KEY (user_id, setting_key)
  );

  -- Connection requests between students. status 'pending' until the addressee accepts.
  CREATE TABLE IF NOT EXISTS connections (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    requester_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    addressee_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status        TEXT    NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted')),
    created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
    responded_at  TEXT,
    UNIQUE (requester_id, addressee_id),
    CHECK (requester_id <> addressee_id)
  );

  -- Messages (Milestone 1): sender, text, and time, plus EITHER a recipient
  -- (direct message) OR an activity (group chat), never both.
  CREATE TABLE IF NOT EXISTS messages (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    sender_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recipient_id  INTEGER REFERENCES users(id) ON DELETE CASCADE,
    activity_id   INTEGER REFERENCES activities(id) ON DELETE CASCADE,
    body          TEXT    NOT NULL CHECK (length(body) BETWEEN 1 AND 1000),
    created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
    CHECK ((recipient_id IS NULL) <> (activity_id IS NULL))
  );

  -- Notifications (Milestone 1): the user, type, message, and whether it was read.
  CREATE TABLE IF NOT EXISTS notifications (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type         TEXT    NOT NULL CHECK (type IN (${list(NOTIFICATION_TYPES)})),
    message      TEXT    NOT NULL,
    actor_id     INTEGER REFERENCES users(id) ON DELETE SET NULL,
    activity_id  INTEGER REFERENCES activities(id) ON DELETE CASCADE,
    is_read      INTEGER NOT NULL DEFAULT 0 CHECK (is_read IN (0, 1)),
    created_at   TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  ${ACTIVITY_INDEXES}
  CREATE INDEX IF NOT EXISTS idx_participants_user ON activity_participants(user_id);
  CREATE INDEX IF NOT EXISTS idx_messages_recipient ON messages(recipient_id, sender_id);
  CREATE INDEX IF NOT EXISTS idx_messages_activity ON messages(activity_id);
  CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);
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

  // Older databases don't allow the 'Event' category or activities without a spot limit.
  // SQLite can't change a CHECK constraint in place, so copy the rows into a new table.
  const { sql } = db.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'activities'").get();
  if (!sql.includes("'Event'")) {
    db.exec('PRAGMA foreign_keys = OFF');
    db.exec('BEGIN');
    try {
      db.exec(activitiesTable('activities_new'));
      db.exec(`INSERT INTO activities_new
                 (id, title, category, date, time, location, description, max_participants, host_id, status, created_at, updated_at)
               SELECT id, title, category, date, time, location, description, max_participants, host_id, status, created_at, updated_at
               FROM activities`);
      db.exec('DROP TABLE activities');
      db.exec('ALTER TABLE activities_new RENAME TO activities');
      db.exec(ACTIVITY_INDEXES);
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    } finally {
      db.exec('PRAGMA foreign_keys = ON');
    }
  }
}

// Used by "npm run db:reset" to start over with fresh sample data.
export function dropSchema() {
  db.exec(`
    DROP TABLE IF EXISTS notifications;
    DROP TABLE IF EXISTS messages;
    DROP TABLE IF EXISTS connections;
    DROP TABLE IF EXISTS user_settings;
    DROP TABLE IF EXISTS user_interests;
    DROP TABLE IF EXISTS activity_participants;
    DROP TABLE IF EXISTS activities;
    DROP TABLE IF EXISTS users;
  `);
}
