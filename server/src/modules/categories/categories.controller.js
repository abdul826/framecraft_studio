import { z } from 'zod';
import { Category } from './category.model.js';
import { Project } from '../projects/project.model.js';
import { Service } from '../services/service.model.js';
import { ApiError, sendSuccess } from '../../utils/ApiError.js';
import {
  assertDocumentsExist,
  objectIdSchema,
  optionalObjectId,
  resolveUniqueSlug,
} from '../../utils/helpers.js';
import { serializeCategory } from '../../utils/serializers.js';
import { toSlug } from '../../utils/slug.js';
import { MediaAsset } from '../media/mediaAsset.model.js';

const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .max(100)
  .refine((v) => v === '' || toSlug(v) === v, 'Slug may contain lowercase letters, numbers and hyphens only.');

export const createCategorySchema = z.object({
  name: z.string().trim().min(1).max(80),
  slug: slugField.optional(),
  description: z.string().trim().max(400).optional(),
  coverMediaId: optionalObjectId.optional(),
  sortOrder: z.coerce.number().int().min(0).max(100000).optional(),
  isActive: z.boolean().optional(),
});

export const updateCategorySchema = createCategorySchema.partial();
export const idParamSchema = z.object({ id: objectIdSchema });

const populateCover = { path: 'coverMediaId' };

async function projectCounts(match) {
  const rows = await Project.aggregate([
    { $match: match },
    { $group: { _id: '$categoryId', count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [String(row._id), row.count]));
}

export async function listPublicCategories(_req, res) {
  const categories = await Category.find({ isActive: true })
    .sort({ sortOrder: 1, name: 1 })
    .populate(populateCover);
  const counts = await projectCounts({ status: 'published' });
  return sendSuccess(
    res,
    categories.map((c) => serializeCategory(c, { projectCount: counts.get(String(c._id)) ?? 0 })),
  );
}

export async function listAdminCategories(_req, res) {
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 }).populate(populateCover);
  const counts = await projectCounts({});
  return sendSuccess(
    res,
    categories.map((c) => serializeCategory(c, { projectCount: counts.get(String(c._id)) ?? 0 })),
  );
}

export async function createCategory(req, res) {
  const data = req.body;
  if (data.coverMediaId) await assertDocumentsExist(MediaAsset, [data.coverMediaId], 'coverMediaId');
  const slug = await resolveUniqueSlug(Category, { requested: data.slug, fallbackSource: data.name });
  const created = await Category.create({ ...data, slug, coverMediaId: data.coverMediaId ?? null });
  await created.populate(populateCover);
  return sendSuccess(res, serializeCategory(created, { projectCount: 0 }), undefined, 201);
}

export async function updateCategory(req, res) {
  const category = await Category.findById(req.params.id);
  if (!category) throw ApiError.notFound('Category not found.');

  const data = req.body;
  if (data.coverMediaId) await assertDocumentsExist(MediaAsset, [data.coverMediaId], 'coverMediaId');
  if (data.slug && data.slug !== category.slug) {
    data.slug = await resolveUniqueSlug(Category, { requested: data.slug, excludeId: category._id });
  } else {
    delete data.slug;
  }

  category.set(data);
  await category.save();
  await category.populate(populateCover);
  const projectCount = await Project.countDocuments({ categoryId: category._id });
  return sendSuccess(res, serializeCategory(category, { projectCount }));
}

export async function deleteCategory(req, res) {
  const category = await Category.findById(req.params.id);
  if (!category) throw ApiError.notFound('Category not found.');

  const projectCount = await Project.countDocuments({ categoryId: category._id });
  if (projectCount > 0) {
    throw ApiError.conflict(
      `This category is used by ${projectCount} project(s). Reassign or delete them first.`,
      { projectCount },
    );
  }

  await Service.updateMany({ relatedCategoryIds: category._id }, { $pull: { relatedCategoryIds: category._id } });
  await category.deleteOne();
  return sendSuccess(res, { deleted: true });
}
