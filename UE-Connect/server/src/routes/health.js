import { Router } from 'express';
import db from '../db/connection.js';

const router = Router();

// GET /api/health
// Checks that the API is running and can reach the database.
router.get('/', (req, res) => {
  try {
    const { count } = db.prepare('SELECT COUNT(*) AS count FROM activities').get();
    res.json({ api: 'ok', database: 'ok', activities: count });
  } catch (err) {
    console.error('Database check failed:', err.message);
    res.status(503).json({ api: 'ok', database: 'error', error: 'Database is not available.' });
  }
});

export default router;
