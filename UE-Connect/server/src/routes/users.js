import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { findActivities } from '../models/activityModel.js';
import { findConnectionBetween, statusFor } from '../models/connectionModel.js';
import {
  findDirectory,
  findUserById,
  getSettings,
  saveSettings,
  toPublicProfile,
  updateUser,
} from '../models/userModel.js';
import { today } from '../utils/dates.js';
import { HttpError } from '../utils/httpError.js';
import { validateSettings, validateUser } from '../validation/userValidation.js';

const router = Router();
router.use(requireAuth);

// GET /api/users  -> students in People search (respects "Show profile in discovery")
router.get('/', (req, res) => {
  res.json(findDirectory(req.user.id));
});

// GET /api/users/me  -> the signed-in student's account and settings
router.get('/me', (req, res) => {
  res.json({ user: req.user, settings: getSettings(req.user.id) });
});

// PATCH /api/users/me  { name?, classYear?, major?, bio?, interests? }
router.patch('/me', (req, res) => {
  const { values, errors } = validateUser(req.body, {
    fields: ['name', 'classYear', 'major', 'bio', 'interests'],
    partial: true,
  });
  if (Object.keys(errors).length > 0) throw new HttpError(400, 'Please fix the highlighted fields.', errors);
  updateUser(req.user.id, values);
  res.json(findUserById(req.user.id));
});

// GET /api/users/me/settings
router.get('/me/settings', (req, res) => {
  res.json(getSettings(req.user.id));
});

// PATCH /api/users/me/settings  { showInterests: false, ... }
router.patch('/me/settings', (req, res) => {
  const { values, errors } = validateSettings(req.body);
  if (Object.keys(errors).length > 0) throw new HttpError(400, 'Invalid settings.', errors);
  saveSettings(req.user.id, values);
  res.json(getSettings(req.user.id));
});

// GET /api/users/:id  -> another student's public profile
router.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'User id must be a positive whole number.');
  const user = findUserById(id);
  if (!user) throw new HttpError(404, `Student ${id} was not found.`);

  const profile = toPublicProfile(user);
  profile.connectionStatus = statusFor(findConnectionBetween(req.user.id, id), req.user.id);

  // Activities they host are public; ones they joined only if they allow it.
  const upcoming = findActivities({ status: 'active' }).filter((a) => a.date >= today());
  profile.hosting = upcoming.filter((a) => a.host.id === id).map((a) => a.id);
  profile.joined = profile.showJoinedActivities
    ? upcoming.filter((a) => a.participants.some((p) => p.id === id)).map((a) => a.id)
    : null;

  res.json(profile);
});

export default router;
