import rateLimit from 'express-rate-limit';

export const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests. Please try again shortly.',
    },
  },
});

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many login attempts. Please wait 15 minutes and try again.',
    },
  },
});

const limited = (message) => ({ error: { code: 'RATE_LIMITED', message } });

// Per-account limiters. They key on the submitted email instead of the client IP, so they still work
// behind proxies/CDNs that hide or rotate the real client address (for example a Vercel /api rewrite).
const emailKey = (prefix) => (req) => `${prefix}:${String(req.body?.email ?? '').trim().toLowerCase()}`;

export const loginEmailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: emailKey('login'),
  validate: { keyGeneratorIpFallback: false, ip: false },
  message: limited('Too many failed sign-in attempts for this account. Please wait 15 minutes and try again.'),
});

export const forgotEmailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: emailKey('forgot'),
  validate: { keyGeneratorIpFallback: false, ip: false },
  message: limited('Too many password reset requests for this account. Please try again in an hour.'),
});

export const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: limited('Too many password reset requests. Please try again in 15 minutes.'),
});

export const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: limited('Too many attempts. Please try again in 15 minutes.'),
});

export const adminMutationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  skip: (req) => ['GET', 'HEAD', 'OPTIONS'].includes(req.method),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many admin write requests. Please slow down.',
    },
  },
});
