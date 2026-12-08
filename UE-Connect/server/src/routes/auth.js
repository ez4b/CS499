import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { createSession, deleteSession } from '../models/sessionModel.js';
import { createUser, findPasswordHash, findUserByEmail, findUserById, getSettings } from '../models/userModel.js';
import { HttpError } from '../utils/httpError.js';
import { UE_EMAIL, validatePassword, validateUser } from '../validation/userValidation.js';

const router = Router();
const BCRYPT_ROUNDS = 10;

// The same message for an unknown email and a wrong password, so the login
// form can't be used to find out which emails have accounts.
const BAD_LOGIN = 'Incorrect email or password.';

function signedIn(userId) {
  return { token: createSession(userId), user: findUserById(userId), settings: getSettings(userId) };
}

// POST /api/auth/login  { email, password }  -> { token, user, settings }
router.post('/login', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!UE_EMAIL.test(email) || !password) {
    throw new HttpError(400, 'Enter your UE email and password.', {
      ...(UE_EMAIL.test(email) ? {} : { email: 'Use your UE email (name@evansville.edu).' }),
      ...(password ? {} : { password: 'Enter your password.' }),
    });
  }

  const user = findUserByEmail(email);
  const hash = user ? findPasswordHash(user.id) : null;
  if (!hash || !(await bcrypt.compare(password, hash))) {
    throw new HttpError(401, BAD_LOGIN);
  }
  res.json(signedIn(user.id));
});

// POST /api/auth/register  { name, email, password, classYear, major, bio?, interests? }
router.post('/register', async (req, res) => {
  const { values, errors } = validateUser(
    { interests: [], bio: '', ...req.body },
    { fields: ['name', 'email', 'classYear', 'major', 'bio', 'interests'] },
  );
  const passwordError = validatePassword(req.body?.password);
  if (passwordError) errors.password = passwordError;
  if (Object.keys(errors).length > 0) throw new HttpError(400, 'Please fix the highlighted fields.', errors);

  if (findUserByEmail(values.email)) {
    throw new HttpError(409, 'An account with that email already exists. Sign in instead.', {
      email: 'This email already has an account.',
    });
  }

  const passwordHash = await bcrypt.hash(req.body.password, BCRYPT_ROUNDS);
  const id = createUser({ ...values, passwordHash });
  res.status(201).json(signedIn(id));
});

// POST /api/auth/logout  -> ends this session
router.post('/logout', requireAuth, (req, res) => {
  deleteSession(req.token);
  res.status(204).end();
});

export default router;
