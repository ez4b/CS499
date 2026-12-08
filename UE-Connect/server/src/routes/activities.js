import { Router } from 'express';
import { transaction } from '../db/connection.js';
import {
  addParticipant,
  findActivities,
  findActivityById,
  insertActivity,
  isParticipant,
  removeParticipant,
  setActivityStatus,
  updateActivity,
} from '../models/activityModel.js';
import { CATEGORIES } from '../db/schema.js';
import { demoUser } from '../middleware/demoUser.js';
import { notify, shortName } from '../models/notificationModel.js';
import { today } from '../utils/dates.js';
import { HttpError } from '../utils/httpError.js';
import { validateActivity } from '../validation/activityValidation.js';

const router = Router();

// Every activity route acts as the demo user (see middleware/demoUser.js).
router.use(demoUser);

// Reads :id from the URL and makes sure the activity exists.
function getActivityOr404(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new HttpError(400, 'Activity id must be a positive whole number.');
  }
  const activity = findActivityById(id);
  if (!activity) throw new HttpError(404, `Activity ${id} was not found.`);
  return activity;
}

function requireHost(activity, user) {
  if (activity.host.id !== user.id) {
    throw new HttpError(403, 'Only the host can change this activity.');
  }
}

// GET /api/activities?status=active&category=Sports&search=gym
// Tells everyone who joined an activity that something changed.
function notifyParticipants(activity, type, message, actorId) {
  for (const person of activity.participants) {
    notify(person.id, { type, message, actorId, activityId: activity.id });
  }
}

router.get('/', (req, res) => {
  const { status, category, search } = req.query;

  if (status && !['active', 'canceled'].includes(status)) {
    throw new HttpError(400, 'status must be "active" or "canceled".');
  }
  if (category && !CATEGORIES.includes(category)) {
    throw new HttpError(400, `category must be one of: ${CATEGORIES.join(', ')}.`);
  }

  res.json(findActivities({ status, category, search: search?.trim() }));
});

// GET /api/activities/:id
router.get('/:id', (req, res) => {
  res.json(getActivityOr404(req));
});

// POST /api/activities  -> create an activity hosted by the demo user
router.post('/', (req, res) => {
  const { values, errors } = validateActivity(req.body);
  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, 'Please fix the highlighted fields.', errors);
  }

  const id = insertActivity(values, req.user.id);
  res.status(201).location(`/api/activities/${id}`).json(findActivityById(id));
});

// PATCH /api/activities/:id  -> host edits some or all fields
router.patch('/:id', (req, res) => {
  const activity = getActivityOr404(req);
  requireHost(activity, req.user);

  if (activity.status === 'canceled') {
    throw new HttpError(409, 'A canceled activity cannot be edited.');
  }

  const { values, errors } = validateActivity(req.body, { partial: true, currentCategory: activity.category });
  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, 'Please fix the highlighted fields.', errors);
  }

  if (values.maxParticipants != null && values.maxParticipants < activity.going) {
    throw new HttpError(409, `${activity.going} people are already going, so the limit cannot be lower.`, {
      maxParticipants: `Must be at least ${activity.going}.`,
    });
  }

  updateActivity(activity.id, values);
  const updated = findActivityById(activity.id);
  notifyParticipants(
    updated,
    'activity_updated',
    `${shortName(req.user.name)} updated ${updated.title}. Check the new details.`,
    req.user.id,
  );
  res.json(updated);
});

// DELETE /api/activities/:id  -> host cancels the activity.
// This is a "soft delete": the row stays with status = 'canceled' so participants
// can still see that it was canceled (it shows under My Activities > Past).
router.delete('/:id', (req, res) => {
  const activity = getActivityOr404(req);
  requireHost(activity, req.user);

  if (activity.status === 'canceled') {
    throw new HttpError(409, 'This activity is already canceled.');
  }

  setActivityStatus(activity.id, 'canceled');
  notifyParticipants(activity, 'activity_canceled', `${activity.title} was canceled by the host.`, req.user.id);
  res.json(findActivityById(activity.id));
});

// POST /api/activities/:id/join  -> demo user joins
router.post('/:id/join', (req, res) => {
  const userId = req.user.id;

  // Check and insert inside one transaction so the limit can never be exceeded.
  const activityId = transaction(() => {
    const activity = getActivityOr404(req);

    if (activity.status === 'canceled') throw new HttpError(409, 'This activity was canceled.');
    if (activity.date < today()) throw new HttpError(409, 'This activity has already happened.');
    if (activity.host.id === userId) throw new HttpError(409, 'You are the host of this activity.');
    if (isParticipant(activity.id, userId)) throw new HttpError(409, 'You already joined this activity.');
    if (activity.spotsLeft === 0) throw new HttpError(409, 'This activity is full.');

    addParticipant(activity.id, userId);
    return activity.id;
  });

  const joined = findActivityById(activityId);
  notify(joined.host.id, {
    type: 'activity_joined',
    message:
      joined.category === 'Event'
        ? `${shortName(req.user.name)} is interested in ${joined.title}.`
        : `${shortName(req.user.name)} joined ${joined.title}.`,
    actorId: userId,
    activityId,
  });
  res.status(201).json(joined);
});

// DELETE /api/activities/:id/join  -> demo user leaves
router.delete('/:id/join', (req, res) => {
  const activity = getActivityOr404(req);

  if (!removeParticipant(activity.id, req.user.id)) {
    throw new HttpError(404, 'You have not joined this activity.');
  }

  notify(activity.host.id, {
    type: 'activity_left',
    message:
      activity.category === 'Event'
        ? `${shortName(req.user.name)} is no longer interested in ${activity.title}.`
        : `${shortName(req.user.name)} left ${activity.title}.`,
    actorId: req.user.id,
    activityId: activity.id,
  });
  res.json(findActivityById(activity.id));
});

export default router;
