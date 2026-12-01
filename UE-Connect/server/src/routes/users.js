import { Router } from 'express';
import { demoUser } from '../middleware/demoUser.js';
import { findAllUsers } from '../models/userModel.js';

const router = Router();

// GET /api/users  -> list of students (public profile fields only)
router.get('/', (req, res) => {
  res.json(findAllUsers());
});

// GET /api/users/me  -> the demo user the API is acting as
router.get('/me', demoUser, (req, res) => {
  res.json(req.user);
});

export default router;
