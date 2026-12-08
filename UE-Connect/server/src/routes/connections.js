import { Router } from 'express';
import { transaction } from '../db/connection.js';
import { requireAuth } from '../middleware/requireAuth.js';
import {
  acceptRequest,
  createRequest,
  deleteConnection,
  findConnectionBetween,
  findConnections,
  statusFor,
} from '../models/connectionModel.js';
import { notify, shortName } from '../models/notificationModel.js';
import { findUserById } from '../models/userModel.js';
import { HttpError } from '../utils/httpError.js';

const router = Router();
router.use(requireAuth);

function otherStudent(value, me) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'userId must be a positive whole number.');
  if (id === me.id) throw new HttpError(400, "You can't connect with yourself.");
  const user = findUserById(id);
  if (!user) throw new HttpError(404, `Student ${id} was not found.`);
  return user;
}

// GET /api/connections  -> [{ userId, status: connected | pending | incoming, user, since }]
router.get('/', (req, res) => {
  res.json(findConnections(req.user.id));
});

// POST /api/connections  { userId }  -> send a connect request
// (If they already sent you one, this accepts it instead.)
router.post('/', (req, res) => {
  const other = otherStudent(req.body?.userId, req.user);
  const me = req.user;

  const result = transaction(() => {
    const existing = findConnectionBetween(me.id, other.id);
    const status = statusFor(existing, me.id);
    if (status === 'connected') throw new HttpError(409, `You're already connected with ${shortName(other.name)}.`);
    if (status === 'pending') throw new HttpError(409, `You already sent ${shortName(other.name)} a request.`);

    if (status === 'incoming') {
      acceptRequest(existing.id);
      notify(other.id, {
        type: 'connection_accepted',
        message: `${shortName(me.name)} accepted your request. You're now connected.`,
        actorId: me.id,
      });
      return { code: 200, status: 'connected' };
    }

    createRequest(me.id, other.id);
    notify(other.id, {
      type: 'connection_request',
      message: `${shortName(me.name)} sent you a connect request.`,
      actorId: me.id,
    });
    return { code: 201, status: 'pending' };
  });

  res.status(result.code).json({ userId: other.id, status: result.status });
});

// POST /api/connections/:userId/accept  -> accept their request
router.post('/:userId/accept', (req, res) => {
  const other = otherStudent(req.params.userId, req.user);
  const existing = findConnectionBetween(req.user.id, other.id);
  if (statusFor(existing, req.user.id) !== 'incoming') {
    throw new HttpError(404, `There is no request from ${shortName(other.name)} to accept.`);
  }
  acceptRequest(existing.id);
  notify(other.id, {
    type: 'connection_accepted',
    message: `${shortName(req.user.name)} accepted your request. You're now connected.`,
    actorId: req.user.id,
  });
  res.json({ userId: other.id, status: 'connected' });
});

// DELETE /api/connections/:userId  -> cancel your request, decline theirs, or remove a connection
router.delete('/:userId', (req, res) => {
  const other = otherStudent(req.params.userId, req.user);
  const existing = findConnectionBetween(req.user.id, other.id);
  if (!existing) throw new HttpError(404, `You have no connection or request with ${shortName(other.name)}.`);
  const previous = statusFor(existing, req.user.id);
  deleteConnection(existing.id);
  res.json({ userId: other.id, status: 'none', previous });
});

export default router;
