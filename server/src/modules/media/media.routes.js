import { Router } from 'express';
import { validateBody, validateParams, validateQuery } from '../../middleware/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  authorizeUpload,
  authorizeUploadSchema,
  completeUpload,
  completeUploadSchema,
  deleteMedia,
  getMedia,
  listMedia,
  listMediaQuery,
  mediaIdParam,
  updateMedia,
  updateMediaSchema,
} from './media.controller.js';

export const adminMediaRouter = Router();
adminMediaRouter.get('/', validateQuery(listMediaQuery), asyncHandler(listMedia));
adminMediaRouter.post('/upload-authorize', validateBody(authorizeUploadSchema), asyncHandler(authorizeUpload));
adminMediaRouter.post('/complete', validateBody(completeUploadSchema), asyncHandler(completeUpload));
adminMediaRouter.get('/:id', validateParams(mediaIdParam), asyncHandler(getMedia));
adminMediaRouter.patch(
  '/:id',
  validateParams(mediaIdParam),
  validateBody(updateMediaSchema),
  asyncHandler(updateMedia),
);
adminMediaRouter.delete('/:id', validateParams(mediaIdParam), asyncHandler(deleteMedia));
