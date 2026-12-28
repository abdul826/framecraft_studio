import { z } from 'zod';
import { ApiError } from './ApiError.js';
import { isSafeCtaDestination, isSafeHttpUrl, toSlug } from './slug.js';

export const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier.');

export const optionalObjectId = z.union([objectIdSchema, z.literal(''), z.null()]).transform((v) => v || null);

export const safeUrlSchema = z
  .string()
  .trim()
  .max(300)
  .refine((v) => isSafeHttpUrl(v), 'Must be a valid http(s) URL.');

export const ctaDestinationSchema = z
  .string()
  .trim()
  .max(300)
  .refine((v) => isSafeCtaDestination(v), 'Must be an internal path or a valid http(s) URL.');

export const phoneSchema = z
  .string()
  .trim()
  .max(30)
  .refine((v) => v === '' || /^\+?[0-9\s\-()]{7,20}$/.test(v), 'Enter a valid phone number.');

export const paginationQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export function paginationMeta(page, limit, total) {
  return { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

export function parseBoolean(value) {
  if (value === true || value === 'true') return true;
  if (value === false || value === 'false') return false;
  return undefined;
}

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Returns a slug that is unique for the model; appends -2, -3 ... for auto-generated slugs.
export async function resolveUniqueSlug(Model, { requested, fallbackSource, excludeId }) {
  const explicit = Boolean(requested);
  const base = toSlug(requested || fallbackSource) || 'item';
  const tracksHistory = Boolean(Model.schema.path('previousSlugs'));
  let candidate = base;
  let suffix = 1;
  for (;;) {
    const filter = tracksHistory
      ? { $or: [{ slug: candidate }, { previousSlugs: candidate }] }
      : { slug: candidate };
    if (excludeId) filter._id = { $ne: excludeId };
    const clash = await Model.exists(filter);
    if (!clash) return candidate;
    if (explicit) {
      throw ApiError.conflict(`The slug "${candidate}" is already in use.`);
    }
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }
}

export async function assertDocumentsExist(Model, ids, label) {
  const unique = [...new Set(ids.filter(Boolean).map(String))];
  if (unique.length === 0) return;
  const count = await Model.countDocuments({ _id: { $in: unique } });
  if (count !== unique.length) {
    throw ApiError.validation(`One or more ${label} references do not exist.`, [
      { field: label, message: 'Referenced record was not found.' },
    ]);
  }
}
