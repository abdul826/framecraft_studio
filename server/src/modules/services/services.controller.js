import { z } from 'zod';
import { Service } from './service.model.js';
import { Category } from '../categories/category.model.js';
import { MediaAsset } from '../media/mediaAsset.model.js';
import { ApiError, sendSuccess } from '../../utils/ApiError.js';
import {
  assertDocumentsExist,
  objectIdSchema,
  optionalObjectId,
  resolveUniqueSlug,
} from '../../utils/helpers.js';
import { serializeService } from '../../utils/serializers.js';
import { toSlug } from '../../utils/slug.js';

export const createServiceSchema = z.object({
  name: z.string().trim().min(1).max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(100)
    .refine((v) => v === '' || toSlug(v) === v, 'Slug may contain lowercase letters, numbers and hyphens only.')
    .optional(),
  summary: z.string().trim().min(1).max(400),
  description: z.string().trim().max(2000).optional(),
  coverMediaId: optionalObjectId.optional(),
  relatedCategoryIds: z.array(objectIdSchema).max(30).optional(),
  sortOrder: z.coerce.number().int().min(0).max(100000).optional(),
  isActive: z.boolean().optional(),
});

export const updateServiceSchema = createServiceSchema.partial();

const populateAll = [{ path: 'coverMediaId' }, { path: 'relatedCategoryIds', select: 'name slug' }];

async function validateRefs(data) {
  if (data.coverMediaId) await assertDocumentsExist(MediaAsset, [data.coverMediaId], 'coverMediaId');
  if (data.relatedCategoryIds?.length) {
    await assertDocumentsExist(Category, data.relatedCategoryIds, 'relatedCategoryIds');
  }
}

export async function listPublicServices(_req, res) {
  const services = await Service.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).populate(populateAll);
  return sendSuccess(res, services.map(serializeService));
}

export async function listAdminServices(_req, res) {
  const services = await Service.find().sort({ sortOrder: 1, name: 1 }).populate(populateAll);
  return sendSuccess(res, services.map(serializeService));
}

export async function createService(req, res) {
  const data = req.body;
  await validateRefs(data);
  const slug = await resolveUniqueSlug(Service, { requested: data.slug, fallbackSource: data.name });
  const created = await Service.create({ ...data, slug, coverMediaId: data.coverMediaId ?? null });
  await created.populate(populateAll);
  return sendSuccess(res, serializeService(created), undefined, 201);
}

export async function updateService(req, res) {
  const service = await Service.findById(req.params.id);
  if (!service) throw ApiError.notFound('Service not found.');

  const data = req.body;
  await validateRefs(data);
  if (data.slug && data.slug !== service.slug) {
    data.slug = await resolveUniqueSlug(Service, { requested: data.slug, excludeId: service._id });
  } else {
    delete data.slug;
  }

  service.set(data);
  await service.save();
  await service.populate(populateAll);
  return sendSuccess(res, serializeService(service));
}

export async function deleteService(req, res) {
  const service = await Service.findById(req.params.id);
  if (!service) throw ApiError.notFound('Service not found.');
  await service.deleteOne();
  return sendSuccess(res, { deleted: true });
}
