import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { requireCsrf } from '../../middleware/csrf.js';
import {
  forgotEmailLimiter,
  forgotPasswordLimiter,
  loginEmailLimiter,
  loginLimiter,
  resetPasswordLimiter,
} from '../../middleware/rateLimiters.js';
import { validateBody } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  forgotPassword,
  forgotPasswordSchema,
  login,
  loginSchema,
  logout,
  me,
  resetPassword,
  resetPasswordSchema,
} from './auth.controller.js';

export const authRouter = Router();

// Auth responses carry the admin identity and CSRF token: never let a CDN or browser cache them.
authRouter.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

// IP limiters run first; the per-email limiters run after validation so the email is normalised.
authRouter.post('/login', loginLimiter, validateBody(loginSchema), loginEmailLimiter, asyncHandler(login));
authRouter.post('/logout', requireAuth, requireCsrf, logout);
authRouter.get('/me', requireAuth, me);
authRouter.post(
  '/forgot-password',
  forgotPasswordLimiter,
  validateBody(forgotPasswordSchema),
  forgotEmailLimiter,
  asyncHandler(forgotPassword),
);
authRouter.post(
  '/reset-password',
  resetPasswordLimiter,
  validateBody(resetPasswordSchema),
  asyncHandler(resetPassword),
);
