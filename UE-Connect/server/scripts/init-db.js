// Usage:
//   npm run db:init    creates the tables and adds sample data if the database is empty
//   npm run db:reset   deletes all data and starts over with fresh sample data
import 'dotenv/config';

const { initDatabase } = await import('../src/db/init.js');
const { dbFile } = await import('../src/db/connection.js');

const reset = process.argv.includes('--reset');
const { seeded } = initDatabase({ reset });

console.log(`Database: ${dbFile}`);
if (reset) console.log('Reset: all tables were dropped and recreated.');
console.log(seeded ? 'Sample data added.' : 'Tables are ready (existing data kept).');
