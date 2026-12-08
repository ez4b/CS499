import { Router } from 'express';
import { createUser, findUserByEmail, findUserById, getSettings } from '../models/userModel.js';
import { HttpError } from '../utils/httpError.js';
import { UE_EMAIL, validateUser } from '../validation/userValidation.js';

const router = Router();

// DEMO SIGN-IN - NOT SECURE.
// There are no passwords. Signing in just looks up the account by UE email and
// returns it; the React app then sends that id in the X-Demo-User-Id header.
// Real University of Evansville single sign-on would replace this.

// POST /api/auth/login  { email }
router.post('/login', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  if (!UE_EMAIL.test(email)) {
    throw new HttpError(400, 'Use your UE email (name@evansville.edu).', { email: 'Use your UE email.' });
  }
  const user = findUserByEmail(email);
  if (!user) {
    throw new HttpError(404, 'No UE Connect account uses that email. Create one instead.', {
      email: 'No account with this email yet.',
    });
  }
  res.json({ user, settings: getSettings(user.id) });
});

// POST /api/auth/register  { name, email, classYear, major, bio?, interests? }
router.post('/register', (req, res) => {
  const { values, errors } = validateUser(
    { interests: [], bio: '', ...req.body },
    { fields: ['name', 'email', 'classYear', 'major', 'bio', 'interests'] },
  );
  if (Object.keys(errors).length > 0) throw new HttpError(400, 'Please fix the highlighted fields.', errors);
  if (findUserByEmail(values.email)) {
    throw new HttpError(409, 'An account with that email already exists. Sign in instead.', {
      email: 'This email already has an account.',
    });
  }
  const id = createUser(values);
  res.status(201).json({ user: findUserById(id), settings: getSettings(id) });
});

// POST /api/auth/logout  (nothing to clear on the server in demo mode)
router.post('/logout', (req, res) => {
  res.status(204).end();
});

export default router;
