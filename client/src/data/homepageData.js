import { mockMedia } from './mockMedia.js';

const mediaById = Object.fromEntries(mockMedia.map((item) => [item.id, item]));

// Minimal, clearly labeled sample content for the API-ready Homepage UI.
// Replace with GET /api/v1/site, /api/v1/projects, and /api/v1/services after backend integration.
export const sampleHomepageConfig = {
  hero: {
    // Configurable by Admin CMS later: 'video' | 'slideshow'
    mode: 'slideshow',
    eyebrow: 'Indore • Bhopal • Madhya Pradesh',
    headline: 'Every Frame Tells a Story.',
    subtitle:
      'Photography, Films & Creative Visuals. Crafted with natural light, unhurried direction, and cinema-grade color for weddings, brands, and automobiles.',
    primaryCta: { label: 'Explore Portfolio', to: '/portfolio' },
    secondaryCta: { label: 'Contact Us', to: '/contact' },
    // Video Mode source (null until real studio reel is uploaded via CMS)
    videoUrl: null,
    posterImage: mediaById['mock-01'],
    // Slideshow Mode ordered frames (local optimized Stitch assets)
    slides: [mediaById['mock-01'], mediaById['mock-08'], mediaById['mock-02']],
  },

  about: {
    eyebrow: 'The Studio',
    headline: 'Visual storytelling rooted in patience and light.',
    description:
      'Based in Indore and working across Bhopal and central India, FrameCraft Studio approaches every commission—whether an intimate courtyard wedding, a rolling automotive shoot, or a commercial brand film—with quiet observation and disciplined post-production.',
    sampleNote:
      'Sample studio introduction copy. Replace with finalized biography and studio philosophy before launch.',
    image: mediaById['mock-06'],
    cta: { label: 'Explore About', to: '/about' },
  },

  featuredProjects: [
    {
      id: 'sample-proj-1',
      slug: 'monsoon-courtyard-vows',
      title: 'Monsoon Courtyard Vows',
      category: 'Wedding',
      location: 'Indore, Madhya Pradesh',
      coverImage: mediaById['mock-02'],
    },
    {
      id: 'sample-proj-2',
      slug: 'dusk-highway-coupe',
      title: 'Dusk Highway Coupe',
      category: 'Automobile',
      location: 'Bhopal Bypass',
      coverImage: mediaById['mock-07'],
    },
    {
      id: 'sample-proj-3',
      slug: 'studio-light-studies',
      title: 'Studio Light Studies',
      category: 'Portraits',
      location: 'Indore Studio',
      coverImage: mediaById['mock-05'],
    },
    {
      id: 'sample-proj-4',
      slug: 'atelier-brass-craft',
      title: 'Atelier Brass & Craft',
      category: 'Commercial',
      location: 'Brand Campaign',
      coverImage: mediaById['mock-09'],
    },
  ],

  servicesPreview: [
    {
      id: 'sample-svc-1',
      title: 'Weddings & Pre-Wedding',
      description:
        'Intimate documentary coverage and editorial couple sessions tailored to your venue and light.',
      coverImage: mediaById['mock-02'],
    },
    {
      id: 'sample-svc-2',
      title: 'Cinematography & Reels',
      description:
        '4K story-driven films, brand commercials, and vertical reels with custom sound and color grading.',
      coverImage: mediaById['mock-10'],
    },
    {
      id: 'sample-svc-3',
      title: 'Automobile & Commercial',
      description:
        'Precision lighting for cars, products, and local businesses seeking clean editorial visuals.',
      coverImage: mediaById['mock-07'],
    },
  ],

  portfolioPreviewCategories: ['All', 'Wedding', 'Cinematography', 'Automobile', 'Commercial', 'Portraits'],

  portfolioPreviewItems: [
    {
      id: 'sample-item-1',
      slug: 'monsoon-courtyard-vows',
      title: 'Twilight Courtyard Film',
      category: 'Cinematography',
      mediaType: 'video',
      image: mediaById['mock-01'],
    },
    {
      id: 'sample-item-2',
      slug: 'dusk-highway-coupe',
      title: 'Blue Hour Highway Coupe',
      category: 'Automobile',
      mediaType: 'photo',
      image: mediaById['mock-08'],
    },
    {
      id: 'sample-item-3',
      slug: 'atelier-brass-craft',
      title: 'Atelier Brass Study',
      category: 'Commercial',
      mediaType: 'photo',
      image: mediaById['mock-09'],
    },
    {
      id: 'sample-item-4',
      slug: 'monsoon-courtyard-vows',
      title: 'Sandstone Arch Ceremony',
      category: 'Wedding',
      mediaType: 'photo',
      image: mediaById['mock-02'],
    },
    {
      id: 'sample-item-5',
      slug: 'studio-light-studies',
      title: 'Rembrandt Studio Portrait',
      category: 'Portraits',
      mediaType: 'photo',
      image: mediaById['mock-05'],
    },
    {
      id: 'sample-item-6',
      slug: 'monsoon-courtyard-vows',
      title: 'Evening Reception Reel',
      category: 'Wedding',
      mediaType: 'video',
      image: mediaById['mock-04'],
    },
  ],

  contactCta: {
    eyebrow: 'Start a Conversation',
    headline: "Let's Create Something Beautiful.",
    description:
      'Available across Indore, Bhopal, and nearby locations. Reach out directly to discuss your upcoming shoot.',
    backgroundImage: mediaById['mock-12'],
    // Keep null until real studio contact details are configured via CMS/env.
    // Valid international digits only (no fake placeholder numbers).
    whatsappNumber: null,
    phoneNumber: null,
    whatsappMessage: 'Hello FrameCraft Studio, I would like to discuss a photography/videography project.',
    contactPageTo: '/contact',
  },
};
