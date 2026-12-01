import { findUserById } from '../models/userModel.js';
import { HttpError } from '../utils/httpError.js';

// DEMO USER - NOT REAL AUTHENTICATION.
// There is no login yet, so every request acts as one student. The React app
// sends that student's id in the "X-Demo-User-Id" header; if it is missing,
// DEMO_USER_ID from .env is used (default 1). Anyone could change this header,
// so it only exists to make the prototype usable until real UE sign-in is added.
export function demoUser(req, res, next) {
  const id = Number(req.get('X-Demo-User-Id') || process.env.DEMO_USER_ID || 1);
  const user = Number.isInteger(id) ? findUserById(id) : null;

  if (!user) {
    return next(new HttpError(401, 'Unknown demo user.'));
  }

  req.user = user;
  next();
}
