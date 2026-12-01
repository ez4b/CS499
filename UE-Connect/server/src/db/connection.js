import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

// One shared SQLite connection for the whole server.
// The file path comes from DB_FILE (default: server/data/ue-connect.db) and
// the file is created automatically the first time the server starts.
const dbFile = resolve(process.env.DB_FILE || 'data/ue-connect.db');
mkdirSync(dirname(dbFile), { recursive: true });

const db = new DatabaseSync(dbFile);

// SQLite does not check foreign keys unless this is turned on for each connection.
db.exec('PRAGMA foreign_keys = ON;');

// Runs `work` inside a transaction. If it throws, every change is rolled back.
// BEGIN IMMEDIATE takes the write lock right away, so two requests cannot both
// pass the "is there a spot left?" check and overfill an activity.
export function transaction(work) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export { dbFile };
export default db;
