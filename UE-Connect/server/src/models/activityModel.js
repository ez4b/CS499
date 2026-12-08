import db from '../db/connection.js';

// All SQL for activities lives here. Every query uses "?" placeholders,
// so user input is never pasted directly into SQL.

const SELECT_ACTIVITIES = `
  SELECT a.id, a.title, a.category, a.date, a.time, a.location, a.description,
         a.max_participants, a.status, a.created_at, a.updated_at,
         u.id AS host_id, u.name AS host_name, u.class_year AS host_class_year, u.major AS host_major
  FROM activities a
  JOIN users u ON u.id = a.host_id
`;

const SELECT_PARTICIPANTS = `
  SELECT p.activity_id, p.joined_at, u.id, u.name, u.class_year, u.major
  FROM activity_participants p
  JOIN users u ON u.id = p.user_id
`;

// Turns database rows into the JSON shape the React app uses.
function toActivity(row, participants) {
  const going = participants.length + 1; // the host counts as one person going
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    date: row.date,
    time: row.time,
    location: row.location,
    description: row.description,
    maxParticipants: row.max_participants,
    status: row.status,
    host: { id: row.host_id, name: row.host_name, classYear: row.host_class_year, major: row.host_major },
    participants,
    going,
    // null = no limit (campus events)
    spotsLeft: row.max_participants === null ? null : Math.max(row.max_participants - going, 0),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toParticipant(row) {
  return {
    id: row.id,
    name: row.name,
    classYear: row.class_year,
    major: row.major,
    joinedAt: row.joined_at,
  };
}

// Optional filters: status ("active" | "canceled"), category, search (title/location/description).
export function findActivities({ status, category, search } = {}) {
  const conditions = [];
  const params = [];

  if (status) {
    conditions.push('a.status = ?');
    params.push(status);
  }
  if (category) {
    conditions.push('a.category = ?');
    params.push(category);
  }
  if (search) {
    conditions.push('(a.title LIKE ? OR a.location LIKE ? OR a.description LIKE ?)');
    const pattern = `%${search}%`;
    params.push(pattern, pattern, pattern);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db.prepare(`${SELECT_ACTIVITIES} ${where} ORDER BY a.date, a.time`).all(...params);

  // Load all participants in one query and group them by activity.
  const participantRows = db.prepare(`${SELECT_PARTICIPANTS} ORDER BY p.joined_at`).all();
  const byActivity = new Map();
  for (const row of participantRows) {
    if (!byActivity.has(row.activity_id)) byActivity.set(row.activity_id, []);
    byActivity.get(row.activity_id).push(toParticipant(row));
  }

  return rows.map((row) => toActivity(row, byActivity.get(row.id) || []));
}

export function findActivityById(id) {
  const row = db.prepare(`${SELECT_ACTIVITIES} WHERE a.id = ?`).get(id);
  if (!row) return null;

  const participants = db
    .prepare(`${SELECT_PARTICIPANTS} WHERE p.activity_id = ? ORDER BY p.joined_at`)
    .all(id)
    .map(toParticipant);

  return toActivity(row, participants);
}

export function insertActivity(values, hostId) {
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO activities
         (title, category, date, time, location, description, max_participants, host_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      values.title,
      values.category,
      values.date,
      values.time,
      values.location,
      values.description,
      values.maxParticipants,
      hostId,
    );
  return Number(lastInsertRowid);
}

// Only updates the fields that were sent.
const COLUMN_FOR_FIELD = {
  title: 'title',
  category: 'category',
  date: 'date',
  time: 'time',
  location: 'location',
  description: 'description',
  maxParticipants: 'max_participants',
};

export function updateActivity(id, changes) {
  const fields = Object.keys(changes).filter((field) => COLUMN_FOR_FIELD[field]);
  if (fields.length === 0) return;

  const setClause = fields.map((field) => `${COLUMN_FOR_FIELD[field]} = ?`).join(', ');
  db.prepare(`UPDATE activities SET ${setClause}, updated_at = datetime('now') WHERE id = ?`).run(
    ...fields.map((field) => changes[field]),
    id,
  );
}

export function setActivityStatus(id, status) {
  db.prepare(`UPDATE activities SET status = ?, updated_at = datetime('now') WHERE id = ?`).run(
    status,
    id,
  );
}

export function isParticipant(activityId, userId) {
  return Boolean(
    db
      .prepare('SELECT 1 FROM activity_participants WHERE activity_id = ? AND user_id = ?')
      .get(activityId, userId),
  );
}

export function addParticipant(activityId, userId) {
  db.prepare('INSERT INTO activity_participants (activity_id, user_id) VALUES (?, ?)').run(
    activityId,
    userId,
  );
}

export function removeParticipant(activityId, userId) {
  const result = db
    .prepare('DELETE FROM activity_participants WHERE activity_id = ? AND user_id = ?')
    .run(activityId, userId);
  return result.changes > 0;
}
