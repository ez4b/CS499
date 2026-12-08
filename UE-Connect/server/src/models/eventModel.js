import db from '../db/connection.js';

// Upcoming campus events with how many students are interested and whether
// the signed-in student is one of them.
export function findUpcomingEvents(userId, today) {
  return db
    .prepare(
      `SELECT e.id, e.title, e.date, e.time, e.location, e.organizer, e.description,
              (SELECT COUNT(*) FROM event_interests i WHERE i.event_id = e.id) AS interested_count,
              EXISTS (SELECT 1 FROM event_interests i WHERE i.event_id = e.id AND i.user_id = ?) AS interested
       FROM campus_events e
       WHERE e.date >= ?
       ORDER BY e.date, e.time`,
    )
    .all(userId, today)
    .map((row) => ({
      id: row.id,
      title: row.title,
      date: row.date,
      time: row.time,
      location: row.location,
      organizer: row.organizer,
      description: row.description,
      interestedCount: row.interested_count,
      interested: row.interested === 1,
    }));
}

export function eventExists(eventId) {
  return Boolean(db.prepare('SELECT 1 FROM campus_events WHERE id = ?').get(eventId));
}

// INSERT OR IGNORE: marking interest twice is harmless.
export function addInterest(eventId, userId) {
  db.prepare('INSERT OR IGNORE INTO event_interests (event_id, user_id) VALUES (?, ?)').run(eventId, userId);
}

export function removeInterest(eventId, userId) {
  db.prepare('DELETE FROM event_interests WHERE event_id = ? AND user_id = ?').run(eventId, userId);
}
