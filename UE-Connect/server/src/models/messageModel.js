import db from '../db/connection.js';

function toMessage(row) {
  return { id: row.id, senderId: row.sender_id, text: row.body, createdAt: row.created_at };
}

// ---------- Direct messages ----------

export function findDirectMessages(userId, otherId) {
  return db
    .prepare(
      `SELECT id, sender_id, body, created_at FROM messages
       WHERE (sender_id = ? AND recipient_id = ?) OR (sender_id = ? AND recipient_id = ?)
       ORDER BY created_at, id`,
    )
    .all(userId, otherId, otherId, userId)
    .map(toMessage);
}

export function insertDirectMessage(senderId, recipientId, body) {
  const { lastInsertRowid } = db
    .prepare('INSERT INTO messages (sender_id, recipient_id, body) VALUES (?, ?, ?)')
    .run(senderId, recipientId, body);
  return findMessage(lastInsertRowid);
}

// ---------- Activity group chats ----------

export function findGroupMessages(activityId) {
  return db
    .prepare('SELECT id, sender_id, body, created_at FROM messages WHERE activity_id = ? ORDER BY created_at, id')
    .all(activityId)
    .map(toMessage);
}

export function insertGroupMessage(senderId, activityId, body) {
  const { lastInsertRowid } = db
    .prepare('INSERT INTO messages (sender_id, activity_id, body) VALUES (?, ?, ?)')
    .run(senderId, activityId, body);
  return findMessage(lastInsertRowid);
}

function findMessage(id) {
  return toMessage(db.prepare('SELECT id, sender_id, body, created_at FROM messages WHERE id = ?').get(id));
}

// ---------- Conversation list ----------

// Direct conversations (one per other student) with the latest message.
export function findDirectConversations(userId) {
  return db
    .prepare(
      `SELECT u.id AS other_id, u.name, m.id, m.sender_id, m.body, m.created_at
       FROM messages m
       JOIN users u ON u.id = CASE WHEN m.sender_id = ? THEN m.recipient_id ELSE m.sender_id END
       WHERE m.recipient_id IS NOT NULL AND (m.sender_id = ? OR m.recipient_id = ?)
         AND m.id = (
           SELECT MAX(m2.id) FROM messages m2
           WHERE m2.recipient_id IS NOT NULL
             AND ((m2.sender_id = m.sender_id AND m2.recipient_id = m.recipient_id)
               OR (m2.sender_id = m.recipient_id AND m2.recipient_id = m.sender_id))
         )
       ORDER BY m.created_at DESC`,
    )
    .all(userId, userId, userId)
    .map((row) => ({
      id: `dm-${row.other_id}`,
      type: 'direct',
      otherUserId: row.other_id,
      name: row.name,
      lastMessage: toMessage(row),
    }));
}

// Group chats for active activities the student hosts or joined.
export function findGroupConversations(userId) {
  return db
    .prepare(
      `SELECT a.id AS activity_id, a.title,
              m.id, m.sender_id, m.body, m.created_at
       FROM activities a
       LEFT JOIN messages m ON m.id = (SELECT MAX(id) FROM messages WHERE activity_id = a.id)
       WHERE a.status = 'active' AND a.category <> 'Event'
         AND (a.host_id = ? OR EXISTS (
           SELECT 1 FROM activity_participants p WHERE p.activity_id = a.id AND p.user_id = ?))
       ORDER BY COALESCE(m.created_at, a.created_at) DESC`,
    )
    .all(userId, userId)
    .map((row) => ({
      id: `activity-${row.activity_id}`,
      type: 'group',
      activityId: row.activity_id,
      name: `${row.title} chat`,
      lastMessage: row.id ? toMessage(row) : null,
    }));
}
