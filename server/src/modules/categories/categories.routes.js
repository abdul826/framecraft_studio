import { Router } from 'express';
import { validateBody, validateParams } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  createCategory,
  createCategorySchema,
  deleteCategory,
  idParamSchema,
  listAdminCategories,
  listPublicCategories,
  updateCategory,
  updateCategorySchema,
} from './categories.controller.js';

export const publicCategoriesRouter = Router();
publicCategoriesRouter.get('/', asyncHandler(listPublicCategories));

export const adminCategoriesRouter = Router();
adminCategoriesRouter.get('/', asyncHandler(listAdminCategories));
adminCategoriesRouter.post('/', validateBody(createCategorySchema), asyncHandler(createCategory));
adminCategoriesRouter.patch(
  '/:id',
  validateParams(idParamSchema),
  validateBody(updateCategorySchema),
  asyncHandler(updateCategory),
);
adminCategoriesRouter.delete('/:id', validateParams(idParamSchema), asyncHandler(deleteCategory));
