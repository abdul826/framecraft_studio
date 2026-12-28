import { Router } from 'express';
import { validateBody, validateParams } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { idParamSchema } from '../categories/categories.controller.js';
import {
  createService,
  createServiceSchema,
  deleteService,
  listAdminServices,
  listPublicServices,
  updateService,
  updateServiceSchema,
} from './services.controller.js';

export const publicServicesRouter = Router();
publicServicesRouter.get('/', asyncHandler(listPublicServices));

export const adminServicesRouter = Router();
adminServicesRouter.get('/', asyncHandler(listAdminServices));
adminServicesRouter.post('/', validateBody(createServiceSchema), asyncHandler(createService));
adminServicesRouter.patch(
  '/:id',
  validateParams(idParamSchema),
  validateBody(updateServiceSchema),
  asyncHandler(updateService),
);
adminServicesRouter.delete('/:id', validateParams(idParamSchema), asyncHandler(deleteService));
