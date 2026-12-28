const CLOUDINARY_UPLOAD_SEGMENT = '/upload/';

function optimizeCloudinaryUrl(url, transformation) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes(CLOUDINARY_UPLOAD_SEGMENT)) {
    return url;
  }
  return url.replace(CLOUDINARY_UPLOAD_SEGMENT, `${CLOUDINARY_UPLOAD_SEGMENT}${transformation}/`);
}

export function serializeMedia(media) {
  if (!media || !media.secureUrl) return null;
  return {
    id: String(media._id),
    type: media.type,
    url: optimizeCloudinaryUrl(media.secureUrl, 'f_auto,q_auto'),
    thumbnailUrl: media.thumbnailUrl || null,
    posterUrl: media.posterUrl || null,
    width: media.width ?? null,
    height: media.height ?? null,
    duration: media.duration ?? null,
    bytes: media.bytes,
    altText: media.altText || '',
    caption: media.caption || '',
    createdAt: media.createdAt,
  };
}

function serializeCategoryRef(category) {
  if (!category || !category.slug) return null;
  return { id: String(category._id), name: category.name, slug: category.slug };
}

export function serializeCategory(category, extra = {}) {
  return {
    id: String(category._id),
    name: category.name,
    slug: category.slug,
    description: category.description || '',
    coverImage: serializeMedia(category.coverMediaId),
    sortOrder: category.sortOrder,
    isActive: category.isActive,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
    ...extra,
  };
}

export function serializeService(service) {
  const related = Array.isArray(service.relatedCategoryIds) ? service.relatedCategoryIds : [];
  return {
    id: String(service._id),
    name: service.name,
    slug: service.slug,
    summary: service.summary,
    description: service.description || '',
    coverImage: serializeMedia(service.coverMediaId),
    relatedCategories: related.map(serializeCategoryRef).filter(Boolean),
    relatedCategoryIds: related.map((item) => String(item?._id ?? item)),
    sortOrder: service.sortOrder,
    isActive: service.isActive,
    createdAt: service.createdAt,
    updatedAt: service.updatedAt,
  };
}

export function serializeProjectSummary(project) {
  const mediaItems = project.mediaItems || [];
  return {
    id: String(project._id),
    slug: project.slug,
    title: project.title,
    summary: project.summary || '',
    location: project.location || '',
    category: serializeCategoryRef(project.categoryId),
    categoryId: String(project.categoryId?._id ?? project.categoryId),
    coverImage: serializeMedia(project.coverMediaId),
    mediaCount: mediaItems.length,
    hasVideo: mediaItems.some((item) => item.mediaId?.type === 'video'),
    status: project.status,
    isFeatured: project.isFeatured,
    sortOrder: project.sortOrder,
    publishedAt: project.publishedAt,
    updatedAt: project.updatedAt,
  };
}

export function serializeProjectDetail(project) {
  const mediaItems = [...(project.mediaItems || [])]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((item) => {
      const media = serializeMedia(item.mediaId);
      return media
        ? {
            media,
            mediaId: media.id,
            sortOrder: item.sortOrder,
            caption: item.caption || media.caption,
            altText: item.altText || media.altText,
          }
        : null;
    })
    .filter(Boolean);

  return {
    ...serializeProjectSummary(project),
    description: project.description || '',
    mediaItems,
    seoTitle: project.seoTitle || '',
    seoDescription: project.seoDescription || '',
    createdAt: project.createdAt,
  };
}

export function serializeSite(settings, featuredProjects = []) {
  const s = settings.toObject ? settings.toObject() : settings;
  return {
    brandName: s.brandName,
    logo: serializeMedia(s.logoMediaId),
    tagline: s.tagline,
    serviceAreas: s.serviceAreas,
    phone: s.phone,
    whatsapp: s.whatsapp,
    whatsappMessage: s.whatsappMessage,
    email: s.email,
    location: s.location,
    socialLinks: s.socialLinks,
    about: {
      headline: s.about?.headline || '',
      intro: s.about?.intro || '',
      bio: s.about?.bio || '',
      philosophy: s.about?.philosophy || '',
      profileImage: serializeMedia(s.about?.profileMediaId),
    },
    hero: {
      mode: s.hero?.mode,
      eyebrow: s.hero?.eyebrow || '',
      headline: s.hero?.headline || '',
      subtitle: s.hero?.subtitle || '',
      video: serializeMedia(s.hero?.videoMediaId),
      poster: serializeMedia(s.hero?.posterMediaId),
      slides: (s.hero?.slideshowMediaIds || []).map(serializeMedia).filter(Boolean),
      ctaPrimary: s.hero?.ctaPrimary,
      ctaSecondary: s.hero?.ctaSecondary,
    },
    featuredProjects: featuredProjects.map(serializeProjectSummary),
    seoDefaults: s.seoDefaults,
    updatedAt: s.updatedAt,
  };
}
