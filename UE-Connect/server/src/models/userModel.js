import db from '../db/connection.js';

export function findUserById(id) {
  const row = db.prepare('SELECT id, name, email, class_year, bio FROM users WHERE id = ?').get(id);
  if (!row) return null;
  return { id: row.id, name: row.name, email: row.email, classYear: row.class_year, bio: row.bio };
}

export function findAllUsers() {
  return db
    .prepare('SELECT id, name, class_year, bio FROM users ORDER BY id')
    .all()
    .map((row) => ({ id: row.id, name: row.name, classYear: row.class_year, bio: row.bio }));
}
