import { z } from 'zod';
import { Project } from './project.model.js';
import { Category } from '../categories/category.model.js';
import { MediaAsset } from '../media/mediaAsset.model.js';
import { SiteSettings } from '../site/siteSettings.model.js';
import { ApiError, sendSuccess } from '../../utils/ApiError.js';
import {
  assertDocumentsExist,
  escapeRegex,
  objectIdSchema,
  optionalObjectId,
  paginationMeta,
  paginationQuery,
  parseBoolean,
  resolveUniqueSlug,
} from '../../utils/helpers.js';
import { serializeProjectDetail, serializeProjectSummary } from '../../utils/serializers.js';
import { toSlug } from '../../utils/slug.js';

const mediaItemSchema = z.object({
  mediaId: objectIdSchema,
  caption: z.string().trim().max(400).optional().default(''),
  altText: z.string().trim().max(250).optional().default(''),
});

const projectBase = z.object({
  title: z.string().trim().min(1).max(140),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(140)
    .refine((v) => v === '' || toSlug(v) === v, 'Slug may contain lowercase letters, numbers and hyphens only.')
    .optional(),
  summary: z.string().trim().max(500).optional(),
  description: z.string().trim().max(5000).optional(),
  location: z.string().trim().max(140).optional(),
  categoryId: objectIdSchema,
  coverMediaId: optionalObjectId.optional(),
  mediaItems: z.array(mediaItemSchema).max(100).optional(),
  status: z.enum(['draft', 'published']).optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).max(100000).optional(),
  seoTitle: z.string().trim().max(120).optional(),
  seoDescription: z.string().trim().max(300).optional(),
});

export const createProjectSchema = projectBase;
export const updateProjectSchema = projectBase.partial();
export const projectStatusSchema = z.object({ status: z.enum(['draft', 'published']) });

export const publicProjectsQuery = paginationQuery.extend({
  category: z.string().trim().toLowerCase().max(100).optional(),
  featured: z.enum(['true', 'false']).optional(),
});

export const adminProjectsQuery = paginationQuery.extend({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['draft', 'published']).optional(),
  categoryId: objectIdSchema.optional(),
  featured: z.enum(['true', 'false']).optional(),
  q: z.string().trim().max(100).optional(),
});

const populateProject = [
  { path: 'categoryId', select: 'name slug isActive' },
  { path: 'coverMediaId' },
  { path: 'mediaItems.mediaId' },
];

function normalizeMediaItems(items) {
  const seen = new Set();
  const result = [];
  for (const item of items) {
    if (seen.has(item.mediaId)) continue;
    seen.add(item.mediaId);
    result.push({ ...item, sortOrder: result.length });
  }
  return result;
}

function assertPublishable(project) {
  const problems = [];
  if (!project.coverMediaId) problems.push({ field: 'coverMediaId', message: 'A cover image is required to publish.' });
  if (!project.mediaItems?.length) {
    problems.push({ field: 'mediaItems', message: 'At least one media item is required to publish.' });
  }
  if (problems.length > 0) {
    throw ApiError.validation('This project cannot be published yet.', problems);
  }
}

async function validateRefs(data) {
  if (data.categoryId) await assertDocumentsExist(Category, [data.categoryId], 'categoryId');
  const mediaIds = [data.coverMediaId, ...(data.mediaItems || []).map((i) => i.mediaId)];
  await assertDocumentsExist(MediaAsset, mediaIds, 'media');
}

function applyStatus(project, status) {
  if (status === 'published') {
    assertPublishable(project);
    if (!project.publishedAt) project.publishedAt = new Date();
  }
  project.status = status;
}

// ---------- Public ----------

export async function listPublicProjects(req, res) {
  const { page, limit, category, featured } = req.validatedQuery;

  const categoryFilter = { isActive: true };
  if (category) categoryFilter.slug = category;
  const categoryIds = (await Category.find(categoryFilter).select('_id')).map((c) => c._id);

  const filter = { status: 'published', categoryId: { $in: categoryIds } };
  const isFeatured = parseBoolean(featured);
  if (isFeatured !== undefined) filter.isFeatured = isFeatured;

  const [total, projects] = await Promise.all([
    Project.countDocuments(filter),
    Project.find(filter)
      .sort({ sortOrder: 1, publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate(populateProject),
  ]);

  return sendSuccess(res, projects.map(serializeProjectSummary), paginationMeta(page, limit, total));
}

export async function getPublicProject(req, res) {
  const requested = String(req.params.slug).toLowerCase();
  const project = await Project.findOne({
    status: 'published',
    $or: [{ slug: requested }, { previousSlugs: requested }],
  }).populate(populateProject);
  if (!project || !project.categoryId?.isActive) throw ApiError.notFound('Project not found.');
  // The payload carries the current slug so the SPA can replace an outdated URL.
  return sendSuccess(res, serializeProjectDetail(project));
}

// ---------- Admin ----------

export async function listAdminProjects(req, res) {
  const { page, limit, status, categoryId, featured, q } = req.validatedQuery;
  const filter = {};
  if (status) filter.status = status;
  if (categoryId) filter.categoryId = categoryId;
  const isFeatured = parseBoolean(featured);
  if (isFeatured !== undefined) filter.isFeatured = isFeatured;
  if (q) filter.title = { $regex: escapeRegex(q), $options: 'i' };

  const [total, projects] = await Promise.all([
    Project.countDocuments(filter),
    Project.find(filter)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate(populateProject),
  ]);
  return sendSuccess(res, projects.map(serializeProjectSummary), paginationMeta(page, limit, total));
}

export async function getAdminProject(req, res) {
  const project = await Project.findById(req.params.id).populate(populateProject);
  if (!project) throw ApiError.notFound('Project not found.');
  return sendSuccess(res, serializeProjectDetail(project));
}

export async function createProject(req, res) {
  const data = req.body;
  await validateRefs(data);

  const slug = await resolveUniqueSlug(Project, { requested: data.slug, fallbackSource: data.title });
  const { status = 'draft', ...rest } = data;
  const project = new Project({
    ...rest,
    slug,
    coverMediaId: data.coverMediaId ?? null,
    mediaItems: normalizeMediaItems(data.mediaItems ?? []),
  });
  applyStatus(project, status);
  await project.save();
  await project.populate(populateProject);
  return sendSuccess(res, serializeProjectDetail(project), undefined, 201);
}

export async function updateProject(req, res) {
  const project = await Project.findById(req.params.id);
  if (!project) throw ApiError.notFound('Project not found.');

  const { status, ...data } = req.body;
  await validateRefs(data);

  if (data.slug && data.slug !== project.slug) {
    const newSlug = await resolveUniqueSlug(Project, { requested: data.slug, excludeId: project._id });
    // Keep the old URL working once the project has been public.
    const history = new Set(project.previousSlugs);
    if (project.publishedAt) history.add(project.slug);
    history.delete(newSlug);
    project.previousSlugs = [...history];
    data.slug = newSlug;
  } else {
    delete data.slug;
  }
  if (data.mediaItems) data.mediaItems = normalizeMediaItems(data.mediaItems);

  project.set(data);
  // A published project must stay publishable after edits.
  applyStatus(project, status ?? project.status);
  await project.save();
  await project.populate(populateProject);
  return sendSuccess(res, serializeProjectDetail(project));
}

export async function updateProjectStatus(req, res) {
  const project = await Project.findById(req.params.id);
  if (!project) throw ApiError.notFound('Project not found.');
  applyStatus(project, req.body.status);
  await project.save();
  await project.populate(populateProject);
  return sendSuccess(res, serializeProjectDetail(project));
}

export async function deleteProject(req, res) {
  const project = await Project.findById(req.params.id);
  if (!project) throw ApiError.notFound('Project not found.');
  await project.deleteOne();
  await SiteSettings.updateMany({}, { $pull: { featuredProjectIds: project._id } });
  return sendSuccess(res, { deleted: true });
}
