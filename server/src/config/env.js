import dotenv from 'dotenv';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';

// Number of reverse proxies in front of the API (Render = 1; Vercel proxy + Render = 2).
// Needed so rate limits use the real client IP instead of a proxy IP.
const trustProxyHops = Number.parseInt(process.env.TRUST_PROXY ?? '', 10);

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  trustProxy: Number.isInteger(trustProxyHops) && trustProxyHops >= 0 ? trustProxyHops : isProd ? 1 : 0,
  mongoUri: (process.env.MONGO_URI || '').trim(),
  dbName: 'FrameCraft_Studio',
  clientUrl: (process.env.CLIENT_URL || 'http://localhost:5173').trim(),
  siteUrl: (process.env.SITE_URL || (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0])
    .trim()
    .replace(/\/+$/, ''),
  jwtSecret: (process.env.JWT_SECRET || '').trim(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  cookieSameSite: (process.env.COOKIE_SAMESITE || 'lax').trim().toLowerCase(),
  cookieSecure: process.env.COOKIE_SECURE === 'true' || isProd,
  cloudinary: {
    cloudName: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
    apiKey: (process.env.CLOUDINARY_API_KEY || '').trim(),
    apiSecret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
  },
  adminEmail: (process.env.ADMIN_EMAIL || '').trim(),
  adminPassword: process.env.ADMIN_PASSWORD || '',
  appUrl: (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim().replace(/\/+$/, ''),
  passwordResetMinutes: Number(process.env.PASSWORD_RESET_MINUTES) || 30,
  smtp: {
    host: (process.env.SMTP_HOST || '').trim(),
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: (process.env.SMTP_USER || '').trim(),
    pass: process.env.SMTP_PASS || '',
    from: (process.env.SMTP_FROM || '').trim(),
  },
  // MAIL_PROVIDER: "smtp" (default), "resend" or "brevo". API providers work on hosts that block SMTP ports.
  mail: {
    provider: (process.env.MAIL_PROVIDER || 'smtp').trim().toLowerCase(),
    from: (process.env.MAIL_FROM || process.env.SMTP_FROM || '').trim(),
    resendApiKey: (process.env.RESEND_API_KEY || '').trim(),
    brevoApiKey: (process.env.BREVO_API_KEY || '').trim(),
  },
  media: {
    folder: (process.env.CLOUDINARY_FOLDER || 'framecraft').trim().replace(/^\/+|\/+$/g, ''),
    maxImageBytes: Number(process.env.MAX_IMAGE_BYTES) || 15 * 1024 * 1024,
    maxVideoBytes: Number(process.env.MAX_VIDEO_BYTES) || 200 * 1024 * 1024,
  },
};

export function validateStartupEnv() {
  const missing = [];
  if (!env.mongoUri) missing.push('MONGO_URI');
  if (!env.jwtSecret) missing.push('JWT_SECRET');
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}. Configure server/.env before starting the API server.`,
    );
  }
  if (env.jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long.');
  }
}

export function isSmtpConfigured() {
  return Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
}

export function isMailConfigured() {
  switch (env.mail.provider) {
    case 'resend':
      return Boolean(env.mail.resendApiKey && env.mail.from);
    case 'brevo':
      return Boolean(env.mail.brevoApiKey && env.mail.from);
    default:
      return isSmtpConfigured();
  }
}

export function isCloudinaryConfigured() {
  return Boolean(
    env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret,
  );
}
