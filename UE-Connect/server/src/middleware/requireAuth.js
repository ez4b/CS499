import { findSessionUserId } from '../models/sessionModel.js';
import { findUserById } from '../models/userModel.js';
import { HttpError } from '../utils/httpError.js';

// Protects a route: the request must send "Authorization: Bearer <token>" with a
// token from POST /api/auth/login or /register. Sets req.user and req.token.
export function requireAuth(req, res, next) {
  const [scheme, token] = (req.get('Authorization') || '').split(' ');
  const userId = scheme === 'Bearer' && token ? findSessionUserId(token) : null;
  const user = userId ? findUserById(userId) : null;

  if (!user) {
    return next(new HttpError(401, 'Please sign in to continue.'));
  }

  req.user = user;
  req.token = token;
  next();
}
