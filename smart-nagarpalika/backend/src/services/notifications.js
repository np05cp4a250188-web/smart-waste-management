import User from '../models/User.js';
import Route from '../models/Route.js';
import { sendMail, escapeHtml } from '../utils/mailer.js';
import { dateKey, dayName, addDays } from '../utils/date.js';

const wrap = (title, bodyHtml) =>
  `<div style="font-family:Arial,sans-serif;font-size:14px;color:#18181b;max-width:560px">
  <h2 style="color:#166534;font-size:18px;margin:0 0 12px">${escapeHtml(title)}</h2>
  ${bodyHtml}
  <p style="color:#71717a;font-size:12px;margin-top:24px">Smart Nagarpalika &middot; Ward &amp; Route-Wise Waste Management</p>
</div>`;

// Emails the citizen after an admin changes their complaint's status. `complaint` must have `citizen` populated.
export async function notifyComplaintStatus(complaint) {
  const citizen = complaint.citizen;
  if (!citizen?.email) return false;
  const note = complaint.adminNote ? `Note from the office: ${complaint.adminNote}` : '';
  return sendMail({
    to: citizen.email,
    subject: `Your complaint is now "${complaint.status}"`,
    text: [
      `Hello ${citizen.name},`,
      '',
      `The status of your complaint "${complaint.title}" has been changed to ${complaint.status}.`,
      note,
      '',
      'Sign in to Smart Nagarpalika to see the details.',
    ]
      .filter((line, i, all) => line || all[i - 1])
      .join('\n'),
    html: wrap(
      'Complaint status updated',
      `<p>Hello ${escapeHtml(citizen.name)},</p>
  <p>The status of your complaint <strong>${escapeHtml(complaint.title)}</strong> has been changed to <strong>${escapeHtml(complaint.status)}</strong>.</p>
  ${note ? `<p>${escapeHtml(note)}</p>` : ''}
  <p>Sign in to Smart Nagarpalika to see the details.</p>`
    ),
  });
}

// One reminder per active citizen whose ward has a route collected on `date` (default: tomorrow).
export async function buildPickupReminders(date = addDays(dateKey(), 1)) {
  const day = dayName(date);
  const routes = await Route.find({ collectionDays: day }).populate('ward', 'number name');
  const byWard = new Map();
  for (const r of routes) {
    if (!r.ward) continue;
    const key = String(r.ward._id);
    if (!byWard.has(key)) byWard.set(key, []);
    byWard.get(key).push(r);
  }

  const citizens = await User.find({ role: 'citizen', isActive: true, ward: { $in: [...byWard.keys()] } }).select('name email ward');

  const messages = citizens.map((c) => {
    const list = byWard.get(String(c.ward));
    const wardName = list[0].ward.name;
    const line = (r) =>
      `${r.name} (${r.wasteType} waste${r.startTime ? `, from ${r.startTime}` : ''})${r.streets.length ? `: ${r.streets.join(', ')}` : ''}`;
    return {
      to: c.email,
      subject: `Waste collection tomorrow (${day}) in ${wardName}`,
      text: [
        `Hello ${c.name},`,
        '',
        `Waste will be collected in ${wardName} on ${day}, ${date}:`,
        ...list.map((r) => `- ${line(r)}`),
        '',
        'Please keep your segregated waste ready before the start time.',
      ].join('\n'),
      html: wrap(
        `Collection on ${day}`,
        `<p>Hello ${escapeHtml(c.name)},</p>
  <p>Waste will be collected in <strong>${escapeHtml(wardName)}</strong> on ${day}, ${date}:</p>
  <ul>${list.map((r) => `<li>${escapeHtml(line(r))}</li>`).join('')}</ul>
  <p>Please keep your segregated waste ready before the start time.</p>`
      ),
    };
  });

  return { date, day, routes: routes.length, messages };
}

export async function sendPickupReminders(date) {
  const { messages, ...summary } = await buildPickupReminders(date);
  let sent = 0;
  for (const m of messages) if (await sendMail(m)) sent += 1;
  return { ...summary, recipients: messages.length, sent };
}
