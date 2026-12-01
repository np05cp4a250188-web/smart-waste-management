import cron from 'node-cron';
import { sendPickupReminders } from '../services/notifications.js';
import { mailConfigured } from '../utils/mailer.js';

// Daily email to citizens whose ward is collected tomorrow. Default: every day at 18:00 local time.
export default function startReminderJob() {
  const expression = process.env.REMINDER_CRON || '0 18 * * *';
  const timezone = process.env.APP_TIMEZONE || 'Asia/Kathmandu';

  if (!cron.validate(expression)) {
    console.warn(`[reminders] REMINDER_CRON "${expression}" is not a valid cron expression. Reminder job not started.`);
    return;
  }
  if (!mailConfigured()) {
    console.warn('[reminders] SMTP is not configured. The reminder job will run but no emails will be sent.');
  }

  cron.schedule(
    expression,
    async () => {
      try {
        const r = await sendPickupReminders();
        console.log(`[reminders] ${r.date} (${r.day}): ${r.routes} route(s), ${r.sent}/${r.recipients} email(s) sent`);
      } catch (err) {
        console.error(`[reminders] Job failed: ${err.message}`);
      }
    },
    { timezone }
  );
  console.log(`[reminders] Scheduled "${expression}" (${timezone})`);
}
