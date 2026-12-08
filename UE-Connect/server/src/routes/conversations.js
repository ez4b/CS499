import { Router } from 'express';
import { demoUser } from '../middleware/demoUser.js';
import { findActivityById } from '../models/activityModel.js';
import {
  findDirectConversations,
  findDirectMessages,
  findGroupConversations,
  findGroupMessages,
  insertDirectMessage,
  insertGroupMessage,
} from '../models/messageModel.js';
import { notify, shortName } from '../models/notificationModel.js';
import { findUserById, getSetting } from '../models/userModel.js';
import { HttpError } from '../utils/httpError.js';
import { validateMessageText } from '../validation/userValidation.js';

const router = Router();
router.use(demoUser);

function readId(value, label) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, `${label} must be a positive whole number.`);
  return id;
}

function messageText(body) {
  const { text, error } = validateMessageText(body);
  if (error) throw new HttpError(400, error, { text: error });
  return text;
}

// GET /api/conversations  -> group chats for your activities + direct conversations
router.get('/', (req, res) => {
  const all = [...findGroupConversations(req.user.id), ...findDirectConversations(req.user.id)];
  // Newest message first; group chats with no messages yet go last.
  all.sort((a, b) => (b.lastMessage?.createdAt || '').localeCompare(a.lastMessage?.createdAt || ''));
  res.json(all);
});

// ---------- Direct messages ----------

function otherUser(req) {
  const id = readId(req.params.userId, 'User id');
  if (id === req.user.id) throw new HttpError(400, "You can't message yourself.");
  const user = findUserById(id);
  if (!user) throw new HttpError(404, `Student ${id} was not found.`);
  return user;
}

// GET /api/conversations/direct/:userId
router.get('/direct/:userId', (req, res) => {
  const other = otherUser(req);
  res.json({
    id: `dm-${other.id}`,
    type: 'direct',
    otherUserId: other.id,
    name: other.name,
    messages: findDirectMessages(req.user.id, other.id),
  });
});

// POST /api/conversations/direct/:userId  { text }
router.post('/direct/:userId', (req, res) => {
  const other = otherUser(req);
  const text = messageText(req.body);
  if (!getSetting(other.id, 'allowDirectMessages')) {
    throw new HttpError(403, `${shortName(other.name)} isn't accepting direct messages right now.`);
  }
  const message = insertDirectMessage(req.user.id, other.id, text);
  notify(other.id, {
    type: 'message',
    message: `${shortName(req.user.name)} sent you a message.`,
    actorId: req.user.id,
  });
  res.status(201).json(message);
});

// ---------- Activity group chats ----------

// Only the host and students who joined can read or post in the group chat.
function memberActivity(req) {
  const activityId = readId(req.params.activityId, 'Activity id');
  const activity = findActivityById(activityId);
  if (!activity) throw new HttpError(404, `Activity ${activityId} was not found.`);
  if (activity.category === 'Event') throw new HttpError(404, "Campus events don't have a group chat.");
  const memberIds = [activity.host.id, ...activity.participants.map((p) => p.id)];
  if (!memberIds.includes(req.user.id)) {
    throw new HttpError(403, 'Join this activity to see its group chat.');
  }
  return { activity, memberIds };
}

// GET /api/conversations/activity/:activityId
router.get('/activity/:activityId', (req, res) => {
  const { activity } = memberActivity(req);
  res.json({
    id: `activity-${activity.id}`,
    type: 'group',
    activityId: activity.id,
    name: `${activity.title} chat`,
    messages: findGroupMessages(activity.id),
  });
});

// POST /api/conversations/activity/:activityId  { text }
router.post('/activity/:activityId', (req, res) => {
  const { activity, memberIds } = memberActivity(req);
  const text = messageText(req.body);
  if (activity.status === 'canceled') throw new HttpError(409, 'This activity was canceled.');

  const message = insertGroupMessage(req.user.id, activity.id, text);
  for (const memberId of memberIds) {
    if (memberId === req.user.id || !getSetting(memberId, 'allowGroupMessages')) continue;
    notify(memberId, {
      type: 'message',
      message: `${shortName(req.user.name)} posted in ${activity.title} chat.`,
      actorId: req.user.id,
      activityId: activity.id,
    });
  }
  res.status(201).json(message);
});

export default router;
