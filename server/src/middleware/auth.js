import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AdminUser } from '../modules/auth/adminUser.model.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const AUTH_COOKIE_NAME = 'fc_session';

export function signSessionToken(admin) {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET is not configured.');
  }
  return jwt.sign(
    {
      sub: String(admin._id),
      role: admin.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  );
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
    maxAge: 8 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    path: '/',
  });
}

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) {
    throw ApiError.unauthorized('Admin authentication required.');
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw ApiError.unauthorized('Invalid or expired session. Please sign in again.');
  }

  const admin = await AdminUser.findById(payload.sub).select('-passwordHash');
  if (!admin || !admin.isActive) {
    throw ApiError.unauthorized('Admin account is inactive or unavailable.');
  }
  if (admin.passwordChangedAt && payload.iat < Math.floor(admin.passwordChangedAt.getTime() / 1000)) {
    throw ApiError.unauthorized('Your password was changed. Please sign in again.');
  }

  req.admin = admin;
  next();
});

export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.admin || !allowedRoles.includes(req.admin.role)) {
      return next(ApiError.forbidden('You do not have permission for this action.'));
    }
    return next();
  };
}
