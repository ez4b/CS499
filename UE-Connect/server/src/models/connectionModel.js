import db from '../db/connection.js';

// The connection row between two students, in either direction (or undefined).
export function findConnectionBetween(userA, userB) {
  return db
    .prepare(
      `SELECT id, requester_id, addressee_id, status, created_at, responded_at FROM connections
       WHERE (requester_id = ? AND addressee_id = ?) OR (requester_id = ? AND addressee_id = ?)`,
    )
    .get(userA, userB, userB, userA);
}

// Status of a connection from one student's point of view.
export function statusFor(row, viewerId) {
  if (!row) return 'none';
  if (row.status === 'accepted') return 'connected';
  return row.requester_id === viewerId ? 'pending' : 'incoming';
}

// Every connection involving the student, with the other student's basic info.
export function findConnections(userId) {
  return db
    .prepare(
      `SELECT c.id, c.requester_id, c.addressee_id, c.status, c.created_at, c.responded_at,
              u.id AS other_id, u.name, u.class_year, u.major
       FROM connections c
       JOIN users u ON u.id = CASE WHEN c.requester_id = ? THEN c.addressee_id ELSE c.requester_id END
       WHERE c.requester_id = ? OR c.addressee_id = ?
       ORDER BY c.created_at DESC`,
    )
    .all(userId, userId, userId)
    .map((row) => ({
      userId: row.other_id,
      status: statusFor(row, userId),
      user: { id: row.other_id, name: row.name, classYear: row.class_year, major: row.major },
      since: row.responded_at || row.created_at,
    }));
}

export function createRequest(requesterId, addresseeId) {
  db.prepare('INSERT INTO connections (requester_id, addressee_id) VALUES (?, ?)').run(requesterId, addresseeId);
}

export function acceptRequest(connectionId) {
  db.prepare(`UPDATE connections SET status = 'accepted', responded_at = datetime('now') WHERE id = ?`).run(
    connectionId,
  );
}

export function deleteConnection(connectionId) {
  db.prepare('DELETE FROM connections WHERE id = ?').run(connectionId);
}
