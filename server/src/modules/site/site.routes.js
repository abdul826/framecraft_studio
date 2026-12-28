import { Router } from 'express';
import { validateBody } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { getAdminSite, getPublicSite, updateSite, updateSiteSchema } from './site.controller.js';

export const publicSiteRouter = Router();
publicSiteRouter.get('/', asyncHandler(getPublicSite));

export const adminSiteRouter = Router();
adminSiteRouter.get('/', asyncHandler(getAdminSite));
adminSiteRouter.patch('/', validateBody(updateSiteSchema), asyncHandler(updateSite));
