// Maps API payloads to the prop shapes the existing UI components already consume.

export function mediaToUi(media) {
  if (!media) return null;
  return {
    id: media.id,
    src: media.url,
    alt: media.altText || '',
    caption: media.caption || '',
    type: media.type,
    posterUrl: media.posterUrl,
    thumbnailUrl: media.thumbnailUrl,
    width: media.width,
    height: media.height,
  };
}

export function mediaThumb(media) {
  if (!media) return '';
  if (media.type === 'video') return media.posterUrl || media.thumbnailUrl || '';
  return media.thumbnailUrl || media.src || '';
}

export function projectToCard(project) {
  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    summary: project.summary,
    category: project.category?.name ?? '',
    categorySlug: project.category?.slug ?? '',
    location: project.location,
    coverImage: mediaToUi(project.coverImage),
    mediaType: project.hasVideo ? 'video' : 'photo',
    aspect:
      project.coverImage?.width && project.coverImage?.height && project.coverImage.height > project.coverImage.width
        ? 'portrait'
        : 'landscape',
  };
}

export function serviceToCard(service) {
  return {
    id: service.id,
    slug: service.slug,
    // `name`/`summary` feed ServiceCard; `title`/`description` feed the homepage ServicesPreview.
    name: service.name,
    summary: service.summary,
    title: service.name,
    description: service.summary,
    longDescription: service.description,
    coverImage: mediaToUi(service.coverImage),
    relatedCategories: service.relatedCategories ?? [],
    relatedCategorySlug: service.relatedCategories?.[0]?.slug ?? null,
  };
}

export function projectDetailToUi(project) {
  return {
    ...projectToCard(project),
    description: project.description,
    seoTitle: project.seoTitle,
    seoDescription: project.seoDescription,
    gallery: project.mediaItems.map((item) => {
      const isVideo = item.media.type === 'video';
      return {
        id: item.media.id,
        type: isVideo ? 'video' : 'photo',
        media: {
          ...mediaToUi(item.media),
          src: isVideo ? item.media.posterUrl || item.media.thumbnailUrl : item.media.url,
          alt: item.altText || item.media.altText || project.title,
        },
        videoUrl: isVideo ? item.media.url : null,
        posterUrl: item.media.posterUrl,
        caption: item.caption,
      };
    }),
  };
}

export function digitsOnly(value) {
  return typeof value === 'string' ? value.replace(/\D/g, '') : '';
}

export function buildHomepageData({ site, projects, services, categories }) {
  const hero = site?.hero ?? {};
  const heroVideo = hero.video;
  const poster = hero.poster ?? (heroVideo?.posterUrl ? { url: heroVideo.posterUrl, altText: '' } : null);
  const featured = site?.featuredProjects?.length ? site.featuredProjects : projects.filter((p) => p.isFeatured);

  return {
    hero: {
      mode: hero.mode ?? 'slideshow',
      eyebrow: hero.eyebrow,
      headline: hero.headline,
      subtitle: hero.subtitle,
      primaryCta: hero.ctaPrimary?.label ? { label: hero.ctaPrimary.label, to: hero.ctaPrimary.to } : null,
      secondaryCta: hero.ctaSecondary?.label ? { label: hero.ctaSecondary.label, to: hero.ctaSecondary.to } : null,
      videoUrl: heroVideo?.url ?? null,
      posterImage: mediaToUi(poster),
      slides: (hero.slides ?? []).map(mediaToUi),
    },
    about: site?.about
      ? {
          eyebrow: 'The Studio',
          headline: site.about.headline,
          description: site.about.intro || site.about.bio,
          image: mediaToUi(site.about.profileImage),
          cta: { label: 'Explore About', to: '/about' },
        }
      : null,
    featuredProjects: featured.slice(0, 4).map(projectToCard),
    servicesPreview: services.slice(0, 3).map(serviceToCard),
    portfolioPreviewCategories: ['All', ...categories.filter((c) => c.projectCount > 0).map((c) => c.name)],
    portfolioPreviewItems: projects.slice(0, 6).map((p) => {
      const card = projectToCard(p);
      return { id: card.id, slug: card.slug, title: card.title, category: card.category, mediaType: card.mediaType, image: card.coverImage };
    }),
    contactCta: {
      whatsappNumber: digitsOnly(site?.whatsapp) || null,
      phoneNumber: digitsOnly(site?.phone) ? site.phone : null,
      whatsappMessage: site?.whatsappMessage,
      backgroundImage: mediaToUi(hero.poster ?? hero.slides?.[0]),
      contactPageTo: '/contact',
    },
  };
}
