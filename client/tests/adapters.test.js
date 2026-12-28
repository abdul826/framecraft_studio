import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildHomepageData, digitsOnly, mediaThumb, mediaToUi, projectDetailToUi, projectToCard, serviceToCard } from '../src/lib/adapters.js';

const media = (overrides = {}) => ({
  id: 'm1',
  type: 'image',
  url: 'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto/a.jpg',
  thumbnailUrl: 'https://res.cloudinary.com/demo/thumb.jpg',
  posterUrl: null,
  altText: 'Alt',
  caption: '',
  width: 1200,
  height: 800,
  ...overrides,
});

describe('adapters', () => {
  it('maps API media to the UI shape and picks safe thumbnails', () => {
    assert.equal(mediaToUi(null), null);
    assert.equal(mediaToUi(media()).src, media().url);
    const video = mediaToUi(media({ type: 'video', posterUrl: 'https://res.cloudinary.com/p.jpg' }));
    assert.equal(mediaThumb(video), 'https://res.cloudinary.com/p.jpg');
  });

  it('flags portrait covers and video projects on cards', () => {
    const card = projectToCard({
      id: 'p1',
      slug: 's',
      title: 'T',
      category: { name: 'Wedding', slug: 'wedding' },
      coverImage: media({ width: 800, height: 1200 }),
      hasVideo: true,
    });
    assert.equal(card.aspect, 'portrait');
    assert.equal(card.mediaType, 'video');
    assert.equal(card.category, 'Wedding');
  });

  it('uses the poster (not the video file) as the gallery image for videos', () => {
    const detail = projectDetailToUi({
      id: 'p1',
      slug: 's',
      title: 'T',
      category: null,
      coverImage: null,
      mediaItems: [
        {
          media: media({ id: 'v1', type: 'video', url: 'https://res.cloudinary.com/v.mp4', posterUrl: 'https://res.cloudinary.com/v.jpg' }),
          caption: 'Reel',
          altText: '',
        },
      ],
    });
    assert.equal(detail.gallery[0].type, 'video');
    assert.equal(detail.gallery[0].videoUrl, 'https://res.cloudinary.com/v.mp4');
    assert.equal(detail.gallery[0].media.src, 'https://res.cloudinary.com/v.jpg');
  });

  it('maps services for both the services page card and the homepage preview', () => {
    const card = serviceToCard({
      id: 's1',
      slug: 'films',
      name: 'Wedding Films',
      summary: 'Cinematic coverage.',
      coverImage: null,
      relatedCategories: [{ id: 'c1', name: 'Weddings', slug: 'weddings' }],
    });
    assert.equal(card.name, 'Wedding Films');
    assert.equal(card.summary, 'Cinematic coverage.');
    assert.equal(card.title, 'Wedding Films');
    assert.equal(card.description, 'Cinematic coverage.');
    assert.equal(card.relatedCategorySlug, 'weddings');
  });

  it('only exposes contact numbers when they contain real digits', () => {
    assert.equal(digitsOnly('+91 98765-43210'), '919876543210');
    const data = buildHomepageData({
      site: { whatsapp: '', phone: 'n/a', hero: {}, about: {}, featuredProjects: [] },
      projects: [],
      services: [],
      categories: [],
    });
    assert.equal(data.contactCta.whatsappNumber, null);
    assert.equal(data.contactCta.phoneNumber, null);
  });
});
