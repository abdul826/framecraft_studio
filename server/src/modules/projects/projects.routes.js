import { Router } from 'express';
import { validateBody, validateParams, validateQuery } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { idParamSchema } from '../categories/categories.controller.js';
import {
  adminProjectsQuery,
  createProject,
  createProjectSchema,
  deleteProject,
  getAdminProject,
  getPublicProject,
  listAdminProjects,
  listPublicProjects,
  projectStatusSchema,
  publicProjectsQuery,
  updateProject,
  updateProjectSchema,
  updateProjectStatus,
} from './projects.controller.js';

export const publicProjectsRouter = Router();
publicProjectsRouter.get('/', validateQuery(publicProjectsQuery), asyncHandler(listPublicProjects));
publicProjectsRouter.get('/:slug', asyncHandler(getPublicProject));

export const adminProjectsRouter = Router();
adminProjectsRouter.get('/', validateQuery(adminProjectsQuery), asyncHandler(listAdminProjects));
adminProjectsRouter.post('/', validateBody(createProjectSchema), asyncHandler(createProject));
adminProjectsRouter.get('/:id', validateParams(idParamSchema), asyncHandler(getAdminProject));
adminProjectsRouter.patch(
  '/:id',
  validateParams(idParamSchema),
  validateBody(updateProjectSchema),
  asyncHandler(updateProject),
);
adminProjectsRouter.patch(
  '/:id/status',
  validateParams(idParamSchema),
  validateBody(projectStatusSchema),
  asyncHandler(updateProjectStatus),
);
adminProjectsRouter.delete('/:id', validateParams(idParamSchema), asyncHandler(deleteProject));
