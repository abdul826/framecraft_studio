import { z } from 'zod';
import { SiteSettings } from './siteSettings.model.js';
import { Project } from '../projects/project.model.js';
import { MediaAsset } from '../media/mediaAsset.model.js';
import { sendSuccess } from '../../utils/ApiError.js';
import {
  assertDocumentsExist,
  ctaDestinationSchema,
  objectIdSchema,
  optionalObjectId,
  phoneSchema,
  safeUrlSchema,
} from '../../utils/helpers.js';
import { serializeSite } from '../../utils/serializers.js';

const ctaSchema = z.object({
  label: z.string().trim().max(60),
  to: ctaDestinationSchema,
});

export const updateSiteSchema = z.object({
  brandName: z.string().trim().min(1).max(100).optional(),
  logoMediaId: optionalObjectId.optional(),
  tagline: z.string().trim().max(250).optional(),
  serviceAreas: z.array(z.string().trim().min(1).max(60)).max(20).optional(),
  phone: phoneSchema.optional(),
  whatsapp: phoneSchema.optional(),
  whatsappMessage: z.string().trim().max(300).optional(),
  email: z.union([z.literal(''), z.string().trim().toLowerCase().email().max(140)]).optional(),
  location: z.string().trim().max(140).optional(),
  socialLinks: z
    .object({
      instagram: safeUrlSchema.optional(),
      facebook: safeUrlSchema.optional(),
      youtube: safeUrlSchema.optional(),
    })
    .optional(),
  about: z
    .object({
      headline: z.string().trim().max(180).optional(),
      intro: z.string().trim().max(600).optional(),
      bio: z.string().trim().max(4000).optional(),
      philosophy: z.string().trim().max(1500).optional(),
      profileMediaId: optionalObjectId.optional(),
    })
    .optional(),
  hero: z
    .object({
      mode: z.enum(['video', 'slideshow']).optional(),
      eyebrow: z.string().trim().max(120).optional(),
      headline: z.string().trim().max(160).optional(),
      subtitle: z.string().trim().max(400).optional(),
      videoMediaId: optionalObjectId.optional(),
      posterMediaId: optionalObjectId.optional(),
      slideshowMediaIds: z.array(objectIdSchema).max(12).optional(),
      ctaPrimary: ctaSchema.optional(),
      ctaSecondary: ctaSchema.optional(),
    })
    .optional(),
  featuredProjectIds: z.array(objectIdSchema).max(12).optional(),
  seoDefaults: z
    .object({
      title: z.string().trim().max(120).optional(),
      description: z.string().trim().max(300).optional(),
    })
    .optional(),
});

const populateSite = [
  { path: 'logoMediaId' },
  { path: 'about.profileMediaId' },
  { path: 'hero.videoMediaId' },
  { path: 'hero.posterMediaId' },
  { path: 'hero.slideshowMediaIds' },
];

const populateProjects = [
  { path: 'categoryId', select: 'name slug isActive' },
  { path: 'coverMediaId' },
  { path: 'mediaItems.mediaId', select: 'type' },
];

async function getSettingsDocument() {
  return SiteSettings.findOneAndUpdate(
    { singletonKey: 'default' },
    { $setOnInsert: { singletonKey: 'default' } },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  ).populate(populateSite);
}

async function loadFeaturedProjects(settings, { publicOnly }) {
  const ids = settings.featuredProjectIds || [];
  if (ids.length === 0) return [];
  const filter = { _id: { $in: ids } };
  if (publicOnly) filter.status = 'published';
  const projects = await Project.find(filter).populate(populateProjects);
  const order = new Map(ids.map((id, index) => [String(id), index]));
  return projects
    .filter((p) => !publicOnly || p.categoryId?.isActive)
    .sort((a, b) => order.get(String(a._id)) - order.get(String(b._id)));
}

export async function getPublicSite(_req, res) {
  const settings = await getSettingsDocument();
  const featured = await loadFeaturedProjects(settings, { publicOnly: true });
  return sendSuccess(res, serializeSite(settings, featured));
}

export async function getAdminSite(_req, res) {
  const settings = await getSettingsDocument();
  const featured = await loadFeaturedProjects(settings, { publicOnly: false });
  return sendSuccess(res, { ...serializeSite(settings, featured), featuredProjectIds: settings.featuredProjectIds.map(String) });
}

// Flattens nested partial input into dot-path $set entries so untouched siblings are preserved.
function flatten(input, prefix = '', out = {}) {
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) continue;
    const path = prefix ? `${prefix}.${key}` : key;
    const isPlainObject = value !== null && typeof value === 'object' && !Array.isArray(value);
    if (isPlainObject) flatten(value, path, out);
    else out[path] = value;
  }
  return out;
}

export async function updateSite(req, res) {
  const data = req.body;
  await Promise.all([
    assertDocumentsExist(
      MediaAsset,
      [
        data.logoMediaId,
        data.about?.profileMediaId,
        data.hero?.videoMediaId,
        data.hero?.posterMediaId,
        ...(data.hero?.slideshowMediaIds || []),
      ],
      'media',
    ),
    assertDocumentsExist(Project, data.featuredProjectIds || [], 'featuredProjectIds'),
  ]);

  await getSettingsDocument();
  await SiteSettings.updateOne({ singletonKey: 'default' }, { $set: flatten(data) }, { runValidators: true });
  return getAdminSite(req, res);
}
