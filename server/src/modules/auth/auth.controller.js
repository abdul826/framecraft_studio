import { z } from 'zod';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AdminUser } from './adminUser.model.js';
import { sendPasswordResetEmail } from './mailer.js';
import { env } from '../../config/env.js';
import {
  clearAuthCookie,
  setAuthCookie,
  signSessionToken,
} from '../../middleware/auth.js';
import { clearCsrfCookie, CSRF_COOKIE_NAME, issueCsrfCookie } from '../../middleware/csrf.js';
import { ApiError, sendSuccess } from '../../utils/ApiError.js';

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(200),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(20).max(2000),
  password: z.string().min(12, 'Password must be at least 12 characters.').max(128, 'Password is too long.'),
});

const RESET_PURPOSE = 'password-reset';

// The signing key includes the current password hash, so a token stops working as soon as the
// password changes (single use) and cannot be forged from the session JWT secret alone.
function resetSecret(passwordHash) {
  return crypto.createHmac('sha256', env.jwtSecret).update(`reset:${passwordHash}`).digest('hex');
}

function signResetToken(admin) {
  return jwt.sign({ sub: String(admin._id), purpose: RESET_PURPOSE }, resetSecret(admin.passwordHash), {
    algorithm: 'HS256',
    expiresIn: `${env.passwordResetMinutes}m`,
  });
}

// Compared against when the email is unknown so response time does not reveal valid accounts.
const DUMMY_HASH = bcrypt.hashSync('framecraft-dummy-password', 12);

function serializeAdmin(admin) {
  return { id: String(admin._id), email: admin.email, role: admin.role };
}

export async function login(req, res) {
  const { email, password } = req.body;
  const admin = await AdminUser.findOne({ email }).select('+passwordHash');
  const hash = admin?.passwordHash ?? DUMMY_HASH;
  const passwordMatches = await bcrypt.compare(password, hash);

  if (!admin || !admin.isActive || !passwordMatches) {
    throw ApiError.unauthorized('Invalid email or password.');
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  setAuthCookie(res, signSessionToken(admin));
  const csrfToken = issueCsrfCookie(res);
  return sendSuccess(res, { admin: serializeAdmin(admin), csrfToken });
}

export function logout(_req, res) {
  clearAuthCookie(res);
  clearCsrfCookie(res);
  return sendSuccess(res, { loggedOut: true });
}

export function me(req, res) {
  const csrfToken = req.cookies?.[CSRF_COOKIE_NAME] || issueCsrfCookie(res);
  return sendSuccess(res, { admin: serializeAdmin(req.admin), csrfToken });
}

const GENERIC_FORGOT_MESSAGE =
  'If an admin account exists for this email, a password reset link has been sent. The link is valid for a limited time.';

export async function forgotPassword(req, res) {
  const { email } = req.body;
  const admin = await AdminUser.findOne({ email, isActive: true }).select('+passwordHash');

  if (admin) {
    const link = `${env.appUrl}/admin/reset-password?token=${encodeURIComponent(signResetToken(admin))}`;
    // Not awaited: response time must not reveal whether the account exists.
    sendPasswordResetEmail({ to: admin.email, link, minutes: env.passwordResetMinutes }).catch((err) =>
      console.error('[MAIL] Failed to send password reset email:', err.message),
    );
  }

  return sendSuccess(res, { message: GENERIC_FORGOT_MESSAGE });
}

export async function resetPassword(req, res) {
  const { token, password } = req.body;
  const invalid = () => ApiError.badRequest('This reset link is invalid or has expired. Please request a new one.');

  const unverified = jwt.decode(token);
  if (!unverified || typeof unverified.sub !== 'string' || !/^[0-9a-fA-F]{24}$/.test(unverified.sub)) throw invalid();

  const admin = await AdminUser.findById(unverified.sub).select('+passwordHash');
  if (!admin || !admin.isActive) throw invalid();

  try {
    const payload = jwt.verify(token, resetSecret(admin.passwordHash), { algorithms: ['HS256'] });
    if (payload.purpose !== RESET_PURPOSE) throw invalid();
  } catch {
    throw invalid();
  }

  if (await bcrypt.compare(password, admin.passwordHash)) {
    throw ApiError.validation('Choose a password you have not used before.', [
      { field: 'password', message: 'New password must be different from the current one.' },
    ]);
  }

  admin.passwordHash = await bcrypt.hash(password, 12);
  admin.passwordChangedAt = new Date();
  await admin.save();

  clearAuthCookie(res);
  clearCsrfCookie(res);
  return sendSuccess(res, { message: 'Your password has been updated. Please sign in.' });
}
