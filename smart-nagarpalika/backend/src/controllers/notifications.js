import asyncHandler from '../utils/asyncHandler.js';
import { buildPickupReminders } from '../services/notifications.js';
import { sendMail, mailConfigured } from '../utils/mailer.js';

// Admin can trigger tomorrow's pickup reminders by hand (same emails as the daily cron job).
// The response is sent as soon as the recipients are known; delivery continues in the background.
export const runPickupReminders = asyncHandler(async (_req, res) => {
  const { messages, ...summary } = await buildPickupReminders();
  res.status(202).json({ ...summary, recipients: messages.length, emailConfigured: mailConfigured() });
  for (const m of messages) await sendMail(m);
});
