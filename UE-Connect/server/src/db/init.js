import { createSchema, dropSchema } from './schema.js';
import { isDatabaseEmpty, seedDatabase } from './seed.js';

// Creates the tables and adds sample data the first time.
// Existing data is left alone, so changes survive server restarts.
export function initDatabase({ reset = false } = {}) {
  if (reset) dropSchema();
  createSchema();

  if (isDatabaseEmpty()) {
    seedDatabase();
    return { seeded: true };
  }
  return { seeded: false };
}
