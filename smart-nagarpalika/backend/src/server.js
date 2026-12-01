import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import connectDB from './config/db.js';
import mongoSanitize from 'express-mongo-sanitize';
import routes from './routes/index.js';
import { storageConfigured } from './middleware/upload.js';
import { notFound, errorHandler } from './middleware/error.js';
import startReminderJob from './jobs/reminders.js';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error('JWT_SECRET is missing or too short. Set a long random string in .env.');
  process.exit(1);
}

const app = express();

// Behind Render's proxy the client IP is in X-Forwarded-For (needed for rate limiting)
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(helmet());
// CLIENT_URL may list several origins separated by commas, e.g. the local dev URL and the Vercel URL.
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '100kb' }));
// Strips keys starting with "$" or containing "." from body, query and params (NoSQL injection)
app.use(mongoSanitize());
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;
const host = process.env.HOST || '0.0.0.0';

connectDB()
  .then(() => {
    app.listen(port, host, () => console.log(`API running on http://localhost:${port}`));
    startReminderJob();
    if (!storageConfigured()) console.warn('[upload] Cloudinary is not configured. Complaints can be filed, but photo uploads will be rejected.');
  })
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
