import { CLASS_YEARS, INTERESTS } from '../db/schema.js';
import { SETTING_KEYS } from '../db/settings.js';

// Only University of Evansville addresses can have an account.
export const UE_EMAIL = /^[a-z0-9._%+-]+@evansville\.edu$/i;

const rules = {
  name: (value) => {
    if (typeof value !== 'string' || !value.trim()) return 'Name is required.';
    if (value.trim().length > 60) return 'Name must be 60 characters or fewer.';
    return null;
  },
  email: (value) =>
    typeof value === 'string' && UE_EMAIL.test(value.trim()) ? null : 'Use your UE email (name@evansville.edu).',
  classYear: (value) => (CLASS_YEARS.includes(value) ? null : `Class year must be one of: ${CLASS_YEARS.join(', ')}.`),
  major: (value) =>
    typeof value === 'string' && value.trim().length <= 60 ? null : 'Major must be 60 characters or fewer.',
  bio: (value) => (typeof value === 'string' && value.trim().length <= 150 ? null : 'Bio must be 150 characters or fewer.'),
  interests: (value) => {
    if (!Array.isArray(value)) return 'Interests must be a list.';
    if (value.some((interest) => !INTERESTS.includes(interest))) {
      return `Interests must come from: ${INTERESTS.join(', ')}.`;
    }
    return null;
  },
};

// fields: which fields to check. partial: skip fields that were not sent.
export function validateUser(body, { fields, partial = false }) {
  const errors = {};
  const values = {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { values, errors: { body: 'Request body must be a JSON object.' } };
  }

  for (const field of fields) {
    if (partial && body[field] === undefined) continue;
    const error = rules[field](body[field] ?? (field === 'major' || field === 'bio' ? '' : undefined));
    if (error) errors[field] = error;
    else if (field === 'interests') values.interests = [...new Set(body.interests)];
    else values[field] = (body[field] ?? '').trim();
  }

  if (values.email) values.email = values.email.toLowerCase();
  if (partial && Object.keys(values).length === 0 && Object.keys(errors).length === 0) {
    errors.body = `Send at least one of: ${fields.join(', ')}.`;
  }
  return { values, errors };
}

// bcrypt only uses the first 72 bytes, so longer passwords are rejected.
export function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 8) return 'Use at least 8 characters.';
  if (Buffer.byteLength(password) > 72) return 'Use 72 characters or fewer.';
  return null;
}

// { showInterests: false, newMessages: true } -> checked copy, or errors.
export function validateSettings(body) {
  const errors = {};
  const values = {};
  if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length === 0) {
    return { values, errors: { body: `Send one or more of: ${SETTING_KEYS.join(', ')}.` } };
  }
  for (const [key, value] of Object.entries(body)) {
    if (!SETTING_KEYS.includes(key)) errors[key] = 'Unknown setting.';
    else if (typeof value !== 'boolean') errors[key] = 'Must be true or false.';
    else values[key] = value;
  }
  return { values, errors };
}

export function validateMessageText(body) {
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  if (!text) return { error: 'Message cannot be empty.' };
  if (text.length > 1000) return { error: 'Messages must be 1000 characters or fewer.' };
  return { text };
}
