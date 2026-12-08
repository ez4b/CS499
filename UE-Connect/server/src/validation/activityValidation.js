import { CATEGORIES } from '../db/schema.js';
import { today } from '../utils/dates.js';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function isRealDate(value) {
  if (!DATE_PATTERN.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getMonth() === month - 1 && date.getDate() === day;
}

// Rules for each field. Each returns an error message, or null if the value is fine.
const rules = {
  title: (value) => {
    if (typeof value !== 'string' || !value.trim()) return 'Title is required.';
    if (value.trim().length > 60) return 'Title must be 60 characters or fewer.';
    return null;
  },
  category: (value) =>
    CATEGORIES.includes(value) ? null : `Category must be one of: ${CATEGORIES.join(', ')}.`,
  date: (value) => {
    if (typeof value !== 'string' || !isRealDate(value)) return 'Date must be a valid date (YYYY-MM-DD).';
    if (value < today()) return 'Date cannot be in the past.';
    return null;
  },
  time: (value) =>
    typeof value === 'string' && TIME_PATTERN.test(value) ? null : 'Time must be in HH:MM format.',
  location: (value) => {
    if (typeof value !== 'string' || !value.trim()) return 'Location is required.';
    if (value.trim().length > 100) return 'Location must be 100 characters or fewer.';
    return null;
  },
  description: (value) => {
    if (typeof value !== 'string' || !value.trim()) return 'Description is required.';
    if (value.trim().length > 300) return 'Description must be 300 characters or fewer.';
    return null;
  },
  maxParticipants: (value) =>
    Number.isInteger(value) && value >= 2 && value <= 50
      ? null
      : 'People needed must be a whole number from 2 to 50.',
};

const FIELDS = Object.keys(rules);
const EVENT = 'Event';

// Checks a request body.
// partial = false (POST): every field is required.
// partial = true (PATCH): only the fields that were sent are checked; currentCategory is
// the activity's category before the edit.
// Campus events (category 'Event') have no spot limit, so maxParticipants must be left
// out (or null) for them, and is stored as NULL.
// Returns { values, errors }. `errors` is an object like { title: 'Title is required.' }.
export function validateActivity(body, { partial = false, currentCategory } = {}) {
  const errors = {};
  const values = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { values, errors: { body: 'Request body must be a JSON object.' } };
  }

  const category = body.category !== undefined ? body.category : currentCategory;
  const isEvent = category === EVENT;
  const limitSent = body.maxParticipants !== undefined && body.maxParticipants !== null;

  for (const field of FIELDS) {
    if (field === 'maxParticipants' && isEvent) continue; // handled below
    if (partial && body[field] === undefined) {
      // Changing a campus event into a normal activity needs a spot limit.
      if (field === 'maxParticipants' && currentCategory === EVENT && body.category !== undefined) {
        errors.maxParticipants = 'Choose how many people can join.';
      }
      continue;
    }

    // Forms often send numbers as strings, so accept "6" as well as 6.
    let value = body[field];
    if (field === 'maxParticipants' && typeof value === 'string' && value.trim() !== '') {
      value = Number(value);
    }

    const error = rules[field](value);
    if (error) errors[field] = error;
    else values[field] = typeof value === 'string' ? value.trim() : value;
  }

  if (isEvent) {
    if (limitSent) errors.maxParticipants = 'Campus events are open to everyone, so they have no spot limit.';
    else if (!partial || body.category !== undefined || body.maxParticipants === null) values.maxParticipants = null;
  }

  if (partial && Object.keys(values).length === 0 && Object.keys(errors).length === 0) {
    errors.body = `Send at least one of: ${FIELDS.join(', ')}.`;
  }

  return { values, errors };
}
