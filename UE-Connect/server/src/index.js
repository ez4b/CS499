import 'dotenv/config';

// Imported after dotenv so DB_FILE and the other settings are already loaded.
const { default: app } = await import('./app.js');
const { initDatabase } = await import('./db/init.js');
const { dbFile } = await import('./db/connection.js');

const { seeded } = initDatabase();
console.log(`SQLite database: ${dbFile}${seeded ? ' (sample data added)' : ''}`);

const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, () => {
  console.log(`UE Connect API running at http://localhost:${PORT}/api`);
});
