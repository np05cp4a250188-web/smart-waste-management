import { DAYS } from '../models/Route.js';

// Collection days are local to the municipality, so "today" must not depend on the server's timezone.
const TZ = process.env.APP_TIMEZONE || 'Asia/Kathmandu';

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// YYYY-MM-DD in the municipality's timezone
export const dateKey = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);

export const dayName = (key) => DAYS[new Date(`${key}T00:00:00Z`).getUTCDay()];

export const addDays = (key, n) => {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
