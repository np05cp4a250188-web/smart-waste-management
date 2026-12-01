import nodemailer from 'nodemailer';

let transporter;
let warned = false;

export const mailConfigured = () => Boolean(process.env.SMTP_HOST);

const getTransporter = () => {
  if (!mailConfigured()) {
    if (!warned) {
      console.warn('[mail] SMTP is not configured (SMTP_HOST is empty). Emails will be skipped.');
      warned = true;
    }
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      connectionTimeout: 10000,
      socketTimeout: 15000,
    });
  }
  return transporter;
};

export const escapeHtml = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Never throws: a mail failure must not break the request or job that triggered it.
export async function sendMail({ to, subject, text, html }) {
  const t = getTransporter();
  if (!t || !to) return false;
  try {
    await t.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER || 'Smart Nagarpalika <no-reply@smart-nagarpalika.local>',
      to,
      subject,
      text,
      html,
    });
    return true;
  } catch (err) {
    console.error(`[mail] Could not send "${subject}" to ${to}: ${err.message}`);
    return false;
  }
}
