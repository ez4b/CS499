import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { addInterest, eventExists, findUpcomingEvents, removeInterest } from '../models/eventModel.js';
import { today } from '../utils/dates.js';
import { HttpError } from '../utils/httpError.js';

const router = Router();
router.use(requireAuth);

function eventIdFrom(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'Event id must be a positive whole number.');
  if (!eventExists(id)) throw new HttpError(404, `Event ${id} was not found.`);
  return id;
}

function eventById(userId, id) {
  return findUpcomingEvents(userId, '0000-00-00').find((event) => event.id === id);
}

// GET /api/events  -> upcoming campus events
router.get('/', (req, res) => {
  res.json(findUpcomingEvents(req.user.id, today()));
});

// POST /api/events/:id/interest  -> mark "Interested"
router.post('/:id/interest', (req, res) => {
  const id = eventIdFrom(req);
  addInterest(id, req.user.id);
  res.status(201).json(eventById(req.user.id, id));
});

// DELETE /api/events/:id/interest  -> remove "Interested"
router.delete('/:id/interest', (req, res) => {
  const id = eventIdFrom(req);
  removeInterest(id, req.user.id);
  res.json(eventById(req.user.id, id));
});

export default router;
