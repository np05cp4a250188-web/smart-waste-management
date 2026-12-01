import rateLimit from 'express-rate-limit';

const options = (limit, message) => ({
  windowMs: 15 * 60 * 1000,
  limit,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message },
});

// Brute-force protection: only failed attempts count towards the limit.
const failedAttempts = () =>
  rateLimit({
    ...options(Number(process.env.LOGIN_RATE_LIMIT) || 10, 'Too many failed attempts. Please try again in 15 minutes.'),
    skipSuccessfulRequests: true,
  });

export const loginLimiter = failedAttempts();
// Separate counter for the profile form (guessing the current password), so it cannot lock a user out of signing in.
export const profileLimiter = failedAttempts();

// Stops scripted account creation from one address.
export const registerLimiter = rateLimit(
  options(Number(process.env.REGISTER_RATE_LIMIT) || 20, 'Too many accounts created from this address. Please try again later.')
);
