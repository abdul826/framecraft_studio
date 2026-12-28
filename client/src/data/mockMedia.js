import heroCourtyard from '../assets/mock/hero-courtyard-cinematography.webp';
import weddingCourtyard from '../assets/mock/wedding-courtyard-vows.webp';
import preweddingLake from '../assets/mock/prewedding-lake-sunset.webp';
import eventReception from '../assets/mock/event-candlelit-reception.webp';
import portraitRembrandt from '../assets/mock/portrait-rembrandt-studio.webp';
import photographerPortrait from '../assets/mock/photographer-studio-portrait.webp';
import automobileDusk from '../assets/mock/automobile-dusk-coupe.webp';
import automobileBluehour from '../assets/mock/automobile-bluehour-highway.webp';
import commercialBrass from '../assets/mock/commercial-brass-craft.webp';
import cinemaGimbal from '../assets/mock/cinema-camera-gimbal.webp';
import editingSuite from '../assets/mock/service-editing-suite.webp';
import lightingSetup from '../assets/mock/studio-lighting-setup.webp';

// Deduplicated, WebP-optimized placeholder media extracted from stitch-design.zip.
// Keep separate from real client media managed later via CDN / Admin CMS.
export const mockMedia = [
  {
    id: 'mock-01',
    filename: 'hero-courtyard-cinematography.webp',
    src: heroCourtyard,
    alt: 'FrameCraft Studio courtyard cinematography frame',
    category: 'cinematography',
    orientation: 'landscape',
  },
  {
    id: 'mock-02',
    filename: 'wedding-courtyard-vows.webp',
    src: weddingCourtyard,
    alt: 'Wedding ceremony framed beneath warm sandstone arches',
    category: 'wedding',
    orientation: 'landscape',
  },
  {
    id: 'mock-03',
    filename: 'prewedding-lake-sunset.webp',
    src: preweddingLake,
    alt: 'Pre-wedding couple silhouette by the lake at sunset',
    category: 'pre-wedding',
    orientation: 'landscape',
  },
  {
    id: 'mock-04',
    filename: 'event-candlelit-reception.webp',
    src: eventReception,
    alt: 'Candlelit evening reception event photography',
    category: 'events',
    orientation: 'landscape',
  },
  {
    id: 'mock-05',
    filename: 'portrait-rembrandt-studio.webp',
    src: portraitRembrandt,
    alt: 'Fine-art studio portrait with soft Rembrandt lighting',
    category: 'portraits',
    orientation: 'portrait',
  },
  {
    id: 'mock-06',
    filename: 'photographer-studio-portrait.webp',
    src: photographerPortrait,
    alt: 'Photographer holding a cinema camera in the studio',
    category: 'about',
    orientation: 'portrait',
  },
  {
    id: 'mock-07',
    filename: 'automobile-dusk-coupe.webp',
    src: automobileDusk,
    alt: 'Dark coupe captured in motion on a highway at dusk',
    category: 'automobile',
    orientation: 'landscape',
  },
  {
    id: 'mock-08',
    filename: 'automobile-bluehour-highway.webp',
    src: automobileBluehour,
    alt: 'Blue hour highway automotive photograph',
    category: 'automobile',
    orientation: 'landscape',
  },
  {
    id: 'mock-09',
    filename: 'commercial-brass-craft.webp',
    src: commercialBrass,
    alt: 'Commercial product photography of brass craftsmanship and camera gear',
    category: 'commercial',
    orientation: 'landscape',
  },
  {
    id: 'mock-10',
    filename: 'cinema-camera-gimbal.webp',
    src: cinemaGimbal,
    alt: 'Cinema camera rig on gimbal filming an outdoor story',
    category: 'cinematography',
    orientation: 'landscape',
  },
  {
    id: 'mock-11',
    filename: 'service-editing-suite.webp',
    src: editingSuite,
    alt: 'Color grading and video editing suite workspace',
    category: 'editing',
    orientation: 'landscape',
  },
  {
    id: 'mock-12',
    filename: 'studio-lighting-setup.webp',
    src: lightingSetup,
    alt: 'Atmospheric studio lighting setup for editorial shoots',
    category: 'studio',
    orientation: 'landscape',
  },
];
