import { z } from 'zod';
import { MediaAsset } from './mediaAsset.model.js';
import { Project } from '../projects/project.model.js';
import { Category } from '../categories/category.model.js';
import { Service } from '../services/service.model.js';
import { SiteSettings } from '../site/siteSettings.model.js';
import { getCloudinary } from '../../config/cloudinary.js';
import { env } from '../../config/env.js';
import { ApiError, sendSuccess } from '../../utils/ApiError.js';
import { objectIdSchema, paginationMeta, paginationQuery } from '../../utils/helpers.js';
import { serializeMedia } from '../../utils/serializers.js';

const ALLOWED = {
  image: { mimeTypes: ['image/jpeg', 'image/png', 'image/webp'], formats: ['jpg', 'jpeg', 'png', 'webp'] },
  video: { mimeTypes: ['video/mp4', 'video/webm'], formats: ['mp4', 'webm'] },
};

export const authorizeUploadSchema = z.object({
  resourceType: z.enum(['image', 'video']),
  mimeType: z.string().trim().toLowerCase().max(100),
  bytes: z.coerce.number().int().min(1),
  filename: z.string().trim().max(200).optional(),
});

export const completeUploadSchema = z.object({
  publicId: z.string().trim().min(1).max(300),
  resourceType: z.enum(['image', 'video']),
  altText: z.string().trim().max(250).optional().default(''),
  caption: z.string().trim().max(400).optional().default(''),
});

export const updateMediaSchema = z.object({
  altText: z.string().trim().max(250).optional(),
  caption: z.string().trim().max(400).optional(),
});

export const listMediaQuery = paginationQuery.extend({
  limit: z.coerce.number().int().min(1).max(100).default(24),
  type: z.enum(['image', 'video']).optional(),
});

export const mediaIdParam = z.object({ id: objectIdSchema });

function requireCloudinary() {
  const cloudinary = getCloudinary();
  if (!cloudinary) {
    throw ApiError.serviceUnavailable(
      'Media storage is not configured. Set the CLOUDINARY_* variables in server/.env.',
    );
  }
  return cloudinary;
}

function maxBytesFor(resourceType) {
  return resourceType === 'video' ? env.media.maxVideoBytes : env.media.maxImageBytes;
}

function folderFor(resourceType) {
  return `${env.media.folder}/${resourceType === 'video' ? 'videos' : 'images'}`;
}

export async function authorizeUpload(req, res) {
  const cloudinary = requireCloudinary();
  const { resourceType, mimeType, bytes } = req.body;

  if (!ALLOWED[resourceType].mimeTypes.includes(mimeType)) {
    throw ApiError.validation('Unsupported file type.', [
      { field: 'mimeType', message: `Allowed: ${ALLOWED[resourceType].mimeTypes.join(', ')}` },
    ]);
  }
  const limit = maxBytesFor(resourceType);
  if (bytes > limit) {
    throw new ApiError(413, 'PAYLOAD_TOO_LARGE', `File exceeds the ${Math.round(limit / 1024 / 1024)} MB limit.`);
  }

  const timestamp = Math.round(Date.now() / 1000);
  const folder = folderFor(resourceType);
  const paramsToSign = { folder, timestamp };
  const signature = cloudinary.utils.api_sign_request(paramsToSign, env.cloudinary.apiSecret);

  return sendSuccess(res, {
    uploadUrl: `https://api.cloudinary.com/v1_1/${env.cloudinary.cloudName}/${resourceType}/upload`,
    apiKey: env.cloudinary.apiKey,
    timestamp,
    folder,
    signature,
    resourceType,
    maxBytes: limit,
  });
}

export async function completeUpload(req, res) {
  const cloudinary = requireCloudinary();
  const { publicId, resourceType, altText, caption } = req.body;

  if (!publicId.startsWith(`${env.media.folder}/`)) {
    throw ApiError.validation('Asset is outside the allowed media folder.', [
      { field: 'publicId', message: 'Invalid asset location.' },
    ]);
  }

  const existing = await MediaAsset.findOne({ providerAssetId: publicId });
  if (existing) return sendSuccess(res, serializeMedia(existing));

  let asset;
  try {
    asset = await cloudinary.api.resource(publicId, { resource_type: resourceType });
  } catch {
    throw ApiError.badRequest('Uploaded asset could not be verified with the media provider.');
  }

  const limit = maxBytesFor(resourceType);
  const formatAllowed = ALLOWED[resourceType].formats.includes(String(asset.format).toLowerCase());
  if (!formatAllowed || asset.bytes > limit) {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType, invalidate: true }).catch(() => {});
    throw asset.bytes > limit
      ? new ApiError(413, 'PAYLOAD_TOO_LARGE', 'Uploaded file exceeds the allowed size and was removed.')
      : ApiError.validation('Uploaded file type is not allowed and was removed.');
  }

  const thumbnailUrl = cloudinary.url(publicId, {
    resource_type: resourceType,
    secure: true,
    format: resourceType === 'video' ? 'jpg' : undefined,
    transformation: [{ width: 480, height: 480, crop: 'fill', gravity: 'auto', quality: 'auto', fetch_format: 'auto' }],
  });
  const posterUrl =
    resourceType === 'video'
      ? cloudinary.url(publicId, {
          resource_type: 'video',
          secure: true,
          format: 'jpg',
          transformation: [{ start_offset: 0, quality: 'auto', width: 1600, crop: 'limit' }],
        })
      : null;

  const media = await MediaAsset.create({
    provider: 'cloudinary',
    providerAssetId: publicId,
    type: resourceType,
    secureUrl: asset.secure_url,
    thumbnailUrl,
    posterUrl,
    width: asset.width ?? null,
    height: asset.height ?? null,
    duration: asset.duration ?? null,
    bytes: asset.bytes,
    altText,
    caption,
    uploadedBy: req.admin._id,
  });
  return sendSuccess(res, serializeMedia(media), undefined, 201);
}

async function findUsage(mediaId) {
  const [projects, categories, services, settings] = await Promise.all([
    Project.countDocuments({ $or: [{ coverMediaId: mediaId }, { 'mediaItems.mediaId': mediaId }] }),
    Category.countDocuments({ coverMediaId: mediaId }),
    Service.countDocuments({ coverMediaId: mediaId }),
    SiteSettings.countDocuments({
      $or: [
        { logoMediaId: mediaId },
        { 'about.profileMediaId': mediaId },
        { 'hero.videoMediaId': mediaId },
        { 'hero.posterMediaId': mediaId },
        { 'hero.slideshowMediaIds': mediaId },
      ],
    }),
  ]);
  return { projects, categories, services, siteSettings: settings, total: projects + categories + services + settings };
}

export async function listMedia(req, res) {
  const { page, limit, type } = req.validatedQuery;
  const filter = type ? { type } : {};
  const [total, items] = await Promise.all([
    MediaAsset.countDocuments(filter),
    MediaAsset.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
  ]);
  const usages = await Promise.all(items.map((item) => findUsage(item._id)));
  const data = items.map((item, index) => ({ ...serializeMedia(item), usageCount: usages[index].total }));
  return sendSuccess(res, data, paginationMeta(page, limit, total));
}

export async function getMedia(req, res) {
  const media = await MediaAsset.findById(req.params.id);
  if (!media) throw ApiError.notFound('Media asset not found.');
  const usage = await findUsage(media._id);
  return sendSuccess(res, { ...serializeMedia(media), usage });
}

export async function updateMedia(req, res) {
  const media = await MediaAsset.findById(req.params.id);
  if (!media) throw ApiError.notFound('Media asset not found.');
  media.set(req.body);
  await media.save();
  return sendSuccess(res, serializeMedia(media));
}

export async function deleteMedia(req, res) {
  const media = await MediaAsset.findById(req.params.id);
  if (!media) throw ApiError.notFound('Media asset not found.');

  const usage = await findUsage(media._id);
  if (usage.total > 0) {
    throw ApiError.conflict('This asset is still in use and cannot be deleted.', usage);
  }

  const cloudinary = requireCloudinary();
  const result = await cloudinary.uploader.destroy(media.providerAssetId, {
    resource_type: media.type,
    invalidate: true,
  });
  if (result.result !== 'ok' && result.result !== 'not found') {
    throw ApiError.badRequest('The media provider could not delete this asset. Try again.');
  }

  await media.deleteOne();
  return sendSuccess(res, { deleted: true });
}
