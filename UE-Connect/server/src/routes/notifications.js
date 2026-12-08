import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { clearNotifications, findNotifications, markAllRead, markRead } from '../models/notificationModel.js';
import { HttpError } from '../utils/httpError.js';

const router = Router();
router.use(requireAuth);

function listFor(userId) {
  const notifications = findNotifications(userId);
  return { notifications, unreadCount: notifications.filter((n) => !n.read).length };
}

// GET /api/notifications  -> { notifications, unreadCount }
router.get('/', (req, res) => {
  res.json(listFor(req.user.id));
});

// PATCH /api/notifications/:id  { read: true | false }
router.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'Notification id must be a positive whole number.');
  if (typeof req.body?.read !== 'boolean') throw new HttpError(400, '"read" must be true or false.');
  if (!markRead(req.user.id, id, req.body.read)) throw new HttpError(404, `Notification ${id} was not found.`);
  res.json(listFor(req.user.id));
});

// POST /api/notifications/read-all
router.post('/read-all', (req, res) => {
  markAllRead(req.user.id);
  res.json(listFor(req.user.id));
});

// DELETE /api/notifications  -> clear all
router.delete('/', (req, res) => {
  clearNotifications(req.user.id);
  res.json(listFor(req.user.id));
});

export default router;
