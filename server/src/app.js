import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { getDatabaseStatus } from './config/db.js';
import { env } from './config/env.js';
import { requireAuth } from './middleware/auth.js';
import { requireCsrf } from './middleware/csrf.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { adminMutationLimiter, generalApiLimiter } from './middleware/rateLimiters.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { adminCategoriesRouter, publicCategoriesRouter } from './modules/categories/categories.routes.js';
import { adminMediaRouter } from './modules/media/media.routes.js';
import { adminProjectsRouter, publicProjectsRouter } from './modules/projects/projects.routes.js';
import { adminServicesRouter, publicServicesRouter } from './modules/services/services.routes.js';
import { adminSiteRouter, publicSiteRouter } from './modules/site/site.routes.js';
import { getSitemap } from './modules/site/sitemap.controller.js';
import { sendSuccess } from './utils/ApiError.js';
import { asyncHandler } from './utils/asyncHandler.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  if (env.trustProxy > 0) app.set('trust proxy', env.trustProxy);

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientUrl.split(',').map((origin) => origin.trim()).filter(Boolean),
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
    }),
  );
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  app.get('/sitemap.xml', asyncHandler(getSitemap));

  const api = express.Router();
  api.use(generalApiLimiter);

  api.get('/health', (_req, res) =>
    sendSuccess(res, { status: 'ok', database: getDatabaseStatus(), environment: env.nodeEnv }),
  );

  // Public, read-only
  api.use('/site', publicSiteRouter);
  api.use('/categories', publicCategoriesRouter);
  api.use('/services', publicServicesRouter);
  api.use('/projects', publicProjectsRouter);

  // Auth
  api.use('/auth', authRouter);

  // Admin (session + CSRF + write rate limit enforced for every route below)
  const admin = express.Router();
  admin.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  admin.use(requireAuth, requireCsrf, adminMutationLimiter);
  admin.use('/projects', adminProjectsRouter);
  admin.use('/categories', adminCategoriesRouter);
  admin.use('/services', adminServicesRouter);
  admin.use('/site', adminSiteRouter);
  admin.use('/media', adminMediaRouter);
  api.use('/admin', admin);

  app.use('/api/v1', api);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
