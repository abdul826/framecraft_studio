import { mockMedia } from './mockMedia.js';

const mediaById = Object.fromEntries(mockMedia.map((item) => [item.id, item]));

// Minimal clearly labeled sample content for Frontend-First, API-Ready UI previews.
// No real database persistence, no fake phone numbers, and no remote temporary URLs.

export const sampleCategories = [
  { id: 'cat-1', name: 'Wedding', slug: 'wedding', description: 'Intimate ceremonies, rituals, and heritage venue weddings.', sortOrder: 1, isActive: true, projectCount: 2 },
  { id: 'cat-2', name: 'Pre-Wedding', slug: 'pre-wedding', description: 'Golden-hour couple stories across Indore, Bhopal, and scenic locations.', sortOrder: 2, isActive: true, projectCount: 1 },
  { id: 'cat-3', name: 'Cinematography', slug: 'cinematography', description: 'Narrative wedding films, event highlights, and motion reels.', sortOrder: 3, isActive: true, projectCount: 2 },
  { id: 'cat-4', name: 'Events', slug: 'events', description: 'Receptions, cultural gatherings, and private celebrations.', sortOrder: 4, isActive: true, projectCount: 1 },
  { id: 'cat-5', name: 'Portraits', slug: 'portraits', description: 'Editorial studio portraiture and natural-light outdoor sessions.', sortOrder: 5, isActive: true, projectCount: 1 },
  { id: 'cat-6', name: 'Automobile', slug: 'automobile', description: 'Rolling highway shoots, static studio lighting, and launch reels.', sortOrder: 6, isActive: true, projectCount: 1 },
  { id: 'cat-7', name: 'Commercial', slug: 'commercial', description: 'Product still-life, local brands, and campaign visuals.', sortOrder: 7, isActive: true, projectCount: 1 },
  { id: 'cat-8', name: 'Product', slug: 'product', description: 'Clean studio product setups for digital and print catalogs.', sortOrder: 8, isActive: false, projectCount: 0 },
];

export const sampleProjects = [
  {
    id: 'proj-1',
    slug: 'monsoon-courtyard-vows',
    title: 'Monsoon Courtyard Vows',
    category: 'Wedding',
    categorySlug: 'wedding',
    location: 'Indore, Madhya Pradesh',
    summary: 'Warm sandstone arches and unhurried documentary coverage of an intimate courtyard wedding.',
    description:
      '[Sample Project Copy] Replace with real wedding story details, venue context, and owner-approved narrative before launch. Shot with natural twilight light and restrained color grading.',
    status: 'published',
    isFeatured: true,
    mediaType: 'photo',
    aspect: 'landscape',
    updatedAt: 'Sample • Dec 2026',
    coverImage: mediaById['mock-02'],
    seoTitle: 'Monsoon Courtyard Vows — Wedding Photography',
    seoDescription: 'Editorial courtyard wedding photography sample project by FrameCraft Studio.',
    gallery: [
      { id: 'g-1', type: 'photo', media: mediaById['mock-02'], caption: 'Ceremony framed beneath sandstone arches.' },
      { id: 'g-2', type: 'photo', media: mediaById['mock-01'], caption: 'Twilight courtyard wide frame.' },
      { id: 'g-3', type: 'video', media: mediaById['mock-01'], videoUrl: null, caption: 'Courtyard highlights film (video pending upload).' },
      { id: 'g-4', type: 'photo', media: mediaById['mock-04'], caption: 'Candlelit evening reception.' },
    ],
  },
  {
    id: 'proj-2',
    slug: 'studio-light-studies',
    title: 'Studio Light Studies',
    category: 'Portraits',
    categorySlug: 'portraits',
    location: 'Indore Studio',
    summary: 'Fine-art portrait series exploring soft directional key light and neutral tones.',
    description:
      '[Sample Project Copy] Replace with real portrait session context and client permissions before launch. Focuses on calm direction and natural skin rendition.',
    status: 'published',
    isFeatured: true,
    mediaType: 'photo',
    aspect: 'portrait',
    updatedAt: 'Sample • Dec 2026',
    coverImage: mediaById['mock-05'],
    seoTitle: 'Studio Light Studies — Portraits',
    seoDescription: 'Natural and shaped light portrait study sample by FrameCraft Studio.',
    gallery: [
      { id: 'g-5', type: 'photo', media: mediaById['mock-05'], caption: 'Rembrandt-lit studio portrait.' },
      { id: 'g-6', type: 'photo', media: mediaById['mock-06'], caption: 'Behind the lens natural window light.' },
      { id: 'g-7', type: 'photo', media: mediaById['mock-12'], caption: 'Minimal studio lighting setup.' },
    ],
  },
  {
    id: 'proj-3',
    slug: 'dusk-highway-coupe',
    title: 'Dusk Highway Coupe',
    category: 'Automobile',
    categorySlug: 'automobile',
    location: 'Bhopal Bypass',
    summary: 'Low-angle rolling shots and blue-hour reflections captured on open highway stretches.',
    description:
      '[Sample Project Copy] Replace with real automotive shoot details, vehicle notes, and location context before launch.',
    status: 'published',
    isFeatured: true,
    mediaType: 'photo',
    aspect: 'landscape',
    updatedAt: 'Sample • Dec 2026',
    coverImage: mediaById['mock-07'],
    seoTitle: 'Dusk Highway Coupe — Automobile Photography',
    seoDescription: 'Automotive rolling and blue-hour photography sample by FrameCraft Studio.',
    gallery: [
      { id: 'g-8', type: 'photo', media: mediaById['mock-07'], caption: 'Dusk motion tracking frame.' },
      { id: 'g-9', type: 'photo', media: mediaById['mock-08'], caption: 'Blue-hour highway profile.' },
      { id: 'g-10', type: 'video', media: mediaById['mock-08'], videoUrl: null, caption: 'Rolling automotive reel (video pending upload).' },
    ],
  },
  {
    id: 'proj-4',
    slug: 'golden-lake-silhouette',
    title: 'Golden Lake Silhouette',
    category: 'Pre-Wedding',
    categorySlug: 'pre-wedding',
    location: 'Bhopal, Madhya Pradesh',
    summary: 'Quiet sunset pre-wedding story photographed against calm reflective water.',
    description:
      '[Sample Project Copy] Replace with real couple session notes and approved photos before publishing.',
    status: 'published',
    isFeatured: false,
    mediaType: 'photo',
    aspect: 'landscape',
    updatedAt: 'Sample • Dec 2026',
    coverImage: mediaById['mock-03'],
    seoTitle: 'Golden Lake Silhouette — Pre-Wedding',
    seoDescription: 'Sunset lakeside pre-wedding sample project by FrameCraft Studio.',
    gallery: [
      { id: 'g-11', type: 'photo', media: mediaById['mock-03'], caption: 'Lakeside sunset silhouette.' },
      { id: 'g-12', type: 'photo', media: mediaById['mock-02'], caption: 'Heritage architectural portrait.' },
    ],
  },
  {
    id: 'proj-5',
    slug: 'twilight-courtyard-film',
    title: 'Twilight Courtyard Film',
    category: 'Cinematography',
    categorySlug: 'cinematography',
    location: 'Indore, Madhya Pradesh',
    summary: 'Story-driven wedding cinema piece graded with warm highlights and soft shadow rolloff.',
    description:
      '[Sample Project Copy] Replace with final reel embed URL and production notes once real video media is ready.',
    status: 'published',
    isFeatured: false,
    mediaType: 'video',
    aspect: 'video',
    updatedAt: 'Sample • Dec 2026',
    coverImage: mediaById['mock-01'],
    seoTitle: 'Twilight Courtyard Film — Cinematography',
    seoDescription: 'Wedding cinematography sample showcase by FrameCraft Studio.',
    gallery: [
      { id: 'g-13', type: 'video', media: mediaById['mock-01'], videoUrl: null, caption: 'Main highlight film (poster fallback shown).' },
      { id: 'g-14', type: 'photo', media: mediaById['mock-10'], caption: 'Gimbal production rig on location.' },
    ],
  },
  {
    id: 'proj-6',
    slug: 'atelier-brass-craft',
    title: 'Atelier Brass & Craft',
    category: 'Commercial',
    categorySlug: 'commercial',
    location: 'Brand Campaign',
    summary: 'Textural product still-life featuring warm brass surfaces and deep matte shadows.',
    description:
      '[Sample Project Copy] Replace with real client brand brief and deliverable summary before launch.',
    status: 'published',
    isFeatured: true,
    mediaType: 'photo',
    aspect: 'landscape',
    updatedAt: 'Sample • Dec 2026',
    coverImage: mediaById['mock-09'],
    seoTitle: 'Atelier Brass & Craft — Commercial Shoot',
    seoDescription: 'Commercial product photography sample by FrameCraft Studio.',
    gallery: [
      { id: 'g-15', type: 'photo', media: mediaById['mock-09'], caption: 'Hero brass and gear still life.' },
      { id: 'g-16', type: 'photo', media: mediaById['mock-12'], caption: 'Softbox studio environment.' },
    ],
  },
  {
    id: 'proj-7',
    slug: 'candlelit-evening-reception',
    title: 'Candlelit Evening Reception',
    category: 'Events',
    categorySlug: 'events',
    location: 'Indore, Madhya Pradesh',
    summary: 'Ambient evening reception documentation balancing warm practical lights and candid moments.',
    description:
      '[Sample Project Copy] Replace with real event coverage details before publishing.',
    status: 'published',
    isFeatured: false,
    mediaType: 'photo',
    aspect: 'landscape',
    updatedAt: 'Sample • Dec 2026',
    coverImage: mediaById['mock-04'],
    seoTitle: 'Candlelit Evening Reception — Events',
    seoDescription: 'Evening event coverage sample by FrameCraft Studio.',
    gallery: [
      { id: 'g-17', type: 'photo', media: mediaById['mock-04'], caption: 'Warm candlelit dinner ambience.' },
      { id: 'g-18', type: 'photo', media: mediaById['mock-02'], caption: 'Guests gathered in the courtyard.' },
    ],
  },
  {
    id: 'proj-8',
    slug: 'film-grade-motion-cut',
    title: 'Film Grade & Motion Cut',
    category: 'Cinematography',
    categorySlug: 'cinematography',
    location: 'Post-Production Suite',
    summary: 'Draft sample demonstrating color grading workflow and draft-state isolation.',
    description:
      '[Sample Draft Copy] Marked as draft for Admin CMS preview. Excluded from public listings.',
    status: 'draft',
    isFeatured: false,
    mediaType: 'video',
    aspect: 'video',
    updatedAt: 'Sample • Dec 2026',
    coverImage: mediaById['mock-11'],
    seoTitle: 'Film Grade & Motion Cut',
    seoDescription: 'Draft editing and grading sample entry.',
    gallery: [
      { id: 'g-19', type: 'photo', media: mediaById['mock-11'], caption: 'Editing and grading desk.' },
    ],
  },
];

export const publishedProjects = sampleProjects.filter((p) => p.status === 'published');

// Initial 10 services from PRD §1.1 (no fixed public pricing).
export const sampleServices = [
  {
    id: 'svc-1',
    name: 'Wedding Photography',
    slug: 'wedding-photography',
    summary: 'Documentary and editorial coverage of ceremonies, family portraits, and quiet candid moments.',
    relatedCategorySlug: 'wedding',
    coverImage: mediaById['mock-02'],
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'svc-2',
    name: 'Pre-Wedding Photography',
    slug: 'pre-wedding-photography',
    summary: 'Unhurried couple sessions styled around natural light, meaningful locations, and authentic chemistry.',
    relatedCategorySlug: 'pre-wedding',
    coverImage: mediaById['mock-03'],
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 'svc-3',
    name: 'Cinematography',
    slug: 'cinematography',
    summary: 'Story-first wedding, brand, and event films captured with stabilized motion and cinematic color.',
    relatedCategorySlug: 'cinematography',
    coverImage: mediaById['mock-10'],
    sortOrder: 3,
    isActive: true,
  },
  {
    id: 'svc-4',
    name: 'Event Photography',
    slug: 'event-photography',
    summary: 'Coverage for receptions, cultural gatherings, private celebrations, and local business events.',
    relatedCategorySlug: 'events',
    coverImage: mediaById['mock-04'],
    sortOrder: 4,
    isActive: true,
  },
  {
    id: 'svc-5',
    name: 'Portrait & Outdoor Photography',
    slug: 'portrait-outdoor-photography',
    summary: 'Studio and outdoor portraits shaped with soft directional lighting and natural retouching.',
    relatedCategorySlug: 'portraits',
    coverImage: mediaById['mock-05'],
    sortOrder: 5,
    isActive: true,
  },
  {
    id: 'svc-6',
    name: 'Product Photography',
    slug: 'product-photography',
    summary: 'Clean, intentional product visuals built for websites, social campaigns, and print catalogs.',
    relatedCategorySlug: 'commercial',
    coverImage: mediaById['mock-09'],
    sortOrder: 6,
    isActive: true,
  },
  {
    id: 'svc-7',
    name: 'Automobile Photography',
    slug: 'automobile-photography',
    summary: 'Rolling highway compositions, blue-hour profiles, and detail shots for cars and motorcycles.',
    relatedCategorySlug: 'automobile',
    coverImage: mediaById['mock-07'],
    sortOrder: 7,
    isActive: true,
  },
  {
    id: 'svc-8',
    name: 'Brand & Commercial Shoots',
    slug: 'brand-commercial-shoots',
    summary: 'Cohesive photography and motion visuals tailored for local businesses, creators, and launches.',
    relatedCategorySlug: 'commercial',
    coverImage: mediaById['mock-12'],
    sortOrder: 8,
    isActive: true,
  },
  {
    id: 'svc-9',
    name: 'Reels & Short Video Production',
    slug: 'reels-short-video-production',
    summary: 'Vertical short-form videos crafted for smooth pacing, crisp audio, and modern social feeds.',
    relatedCategorySlug: 'cinematography',
    coverImage: mediaById['mock-01'],
    sortOrder: 9,
    isActive: true,
  },
  {
    id: 'svc-10',
    name: 'Photo & Video Editing',
    slug: 'photo-video-editing',
    summary: 'Consistent color grading, retouching, sequencing, and sound finishing for existing footage.',
    relatedCategorySlug: 'cinematography',
    coverImage: mediaById['mock-11'],
    sortOrder: 10,
    isActive: true,
  },
];

export const sampleAbout = {
  eyebrow: 'About the Studio',
  headline: 'Quiet observation. Intentional light.',
  intro:
    'FrameCraft Studio is a photography, videography, cinematography, and editing practice based in Indore, Madhya Pradesh, serving Bhopal and nearby areas as projects permit.',
  bio: '[Sample Biography Placeholder] Replace this paragraph with the owner’s verified personal background, creative journey, and studio story before launch. No awards, years of experience, or client testimonials are invented here.',
  profileImage: mediaById['mock-06'],
  pillars: [
    {
      title: 'Presence over staging',
      description:
        'We prefer unhurried observation over forced poses so every wedding, portrait, and event frame feels honest.',
    },
    {
      title: 'Color & editorial craft',
      description:
        'Every photograph and video is finished with balanced tones, clean highlights, and natural texture in post-production.',
    },
  ],
  serviceAreas: ['Indore', 'Bhopal', 'Ujjain', 'Dewas', 'Nearby Areas (as projects permit)'],
};

export const sampleContact = {
  eyebrow: 'Direct Inquiries',
  headline: "Let's Discuss Your Next Visual Project.",
  description:
    'Pricing varies per assignment and is shared directly after discussing your dates, location, and deliverables. Reach out personally—no rigid packages or automated booking forms.',
  location: 'Indore, Madhya Pradesh',
  serviceAreas: 'Indore, Bhopal & nearby areas',
  // Set to null until real, verified studio contact details are supplied.
  whatsappNumber: null,
  phoneNumber: null,
  email: null,
  socialLinks: [
    { label: 'Instagram', url: null },
    { label: 'YouTube', url: null },
    { label: 'Facebook', url: null },
  ],
  process: [
    {
      step: 'Share Your Dates & Brief',
      description: 'Send your event date, shoot type, and location in Indore, Bhopal, or nearby areas.',
    },
    {
      step: 'Creative Alignment',
      description: 'Discuss visual direction, deliverables, and timeline with the studio directly.',
    },
    {
      step: 'Production & Delivery',
      description: 'Thoughtful on-location capture followed by curated editing and color grading.',
    },
  ],
};

export const sampleMediaLibrary = mockMedia.map((item, idx) => ({
  ...item,
  type: idx === 0 || idx === 9 ? 'video' : 'image',
  dimensions: item.orientation === 'portrait' ? '896×1200' : item.id === 'mock-02' || item.id === 'mock-03' || item.id === 'mock-04' || item.id === 'mock-07' || item.id === 'mock-09' ? '1200×896' : '1376×768',
  fileSizeLabel: 'Optimized WebP',
  referencedBy:
    item.id === 'mock-01'
      ? ['Hero Slideshow', 'Monsoon Courtyard Vows', 'Twilight Courtyard Film']
      : item.id === 'mock-02'
        ? ['Monsoon Courtyard Vows', 'Wedding Photography']
        : item.id === 'mock-06'
          ? ['About Page']
          : item.id === 'mock-07'
            ? ['Dusk Highway Coupe', 'Automobile Photography']
            : item.id === 'mock-09'
              ? ['Atelier Brass & Craft']
              : [],
}));
