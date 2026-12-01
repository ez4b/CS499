import db from '../db/connection.js';
import { getSetting } from './userModel.js';

// Which preference controls each notification type (see db/settings.js).
const PREFERENCE_FOR_TYPE = {
  activity_joined: 'newAttendees',
  activity_left: 'newAttendees',
  activity_updated: 'activityUpdates',
  activity_canceled: 'activityUpdates',
  message: 'newMessages',
  connection_request: 'connectRequests',
  connection_accepted: 'connectRequests',
};

// Creates a notification unless the student turned that kind off in their settings.
export function notify(userId, { type, message, actorId = null, activityId = null }) {
  const preference = PREFERENCE_FOR_TYPE[type];
  if (preference && !getSetting(userId, preference)) return false;

  db.prepare(
    'INSERT INTO notifications (user_id, type, message, actor_id, activity_id) VALUES (?, ?, ?, ?, ?)',
  ).run(userId, type, message, actorId, activityId);
  return true;
}

export function findNotifications(userId) {
  return db
    .prepare(
      `SELECT id, type, message, actor_id, activity_id, is_read, created_at
       FROM notifications WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 100`,
    )
    .all(userId)
    .map((row) => ({
      id: row.id,
      type: row.type,
      message: row.message,
      actorId: row.actor_id,
      activityId: row.activity_id,
      read: row.is_read === 1,
      createdAt: row.created_at,
    }));
}

export function markRead(userId, notificationId, read = true) {
  const result = db
    .prepare('UPDATE notifications SET is_read = ? WHERE id = ? AND user_id = ?')
    .run(read ? 1 : 0, notificationId, userId);
  return result.changes > 0;
}

export function markAllRead(userId) {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(userId);
}

export function clearNotifications(userId) {
  db.prepare('DELETE FROM notifications WHERE user_id = ?').run(userId);
}

// Short display name like "Emma L." for notification text.
export function shortName(name) {
  const [first, last] = name.split(' ');
  return last ? `${first} ${last[0]}.` : first;
}
