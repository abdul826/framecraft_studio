import mongoose from 'mongoose';

const ctaSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, maxlength: 60, default: '' },
    to: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { _id: false },
);

const siteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'default',
      unique: true,
      immutable: true,
    },
    brandName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'FrameCraft Studio',
    },
    logoMediaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MediaAsset',
      default: null,
    },
    tagline: {
      type: String,
      trim: true,
      maxlength: 250,
      default: 'Photography, Videography, Cinematography & Creative Editing.',
    },
    serviceAreas: {
      type: [String],
      default: ['Indore', 'Bhopal', 'Nearby areas'],
    },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    whatsapp: { type: String, trim: true, maxlength: 30, default: '' },
    whatsappMessage: {
      type: String,
      trim: true,
      maxlength: 300,
      default: 'Hello FrameCraft Studio, I would like to discuss a project.',
    },
    email: { type: String, trim: true, lowercase: true, maxlength: 140, default: '' },
    location: { type: String, trim: true, maxlength: 140, default: 'Indore, Madhya Pradesh' },
    socialLinks: {
      instagram: { type: String, trim: true, maxlength: 300, default: '' },
      facebook: { type: String, trim: true, maxlength: 300, default: '' },
      youtube: { type: String, trim: true, maxlength: 300, default: '' },
    },
    about: {
      headline: { type: String, trim: true, maxlength: 180, default: 'Quiet observation. Intentional light.' },
      intro: { type: String, trim: true, maxlength: 600, default: '' },
      bio: { type: String, trim: true, maxlength: 4000, default: '' },
      philosophy: { type: String, trim: true, maxlength: 1500, default: '' },
      profileMediaId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MediaAsset',
        default: null,
      },
    },
    hero: {
      mode: {
        type: String,
        enum: ['video', 'slideshow'],
        default: 'slideshow',
      },
      eyebrow: { type: String, trim: true, maxlength: 120, default: 'Indore • Bhopal • Madhya Pradesh' },
      headline: { type: String, trim: true, maxlength: 160, default: 'Every Frame Tells a Story.' },
      subtitle: { type: String, trim: true, maxlength: 400, default: '' },
      videoMediaId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MediaAsset',
        default: null,
      },
      posterMediaId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MediaAsset',
        default: null,
      },
      slideshowMediaIds: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'MediaAsset',
        },
      ],
      ctaPrimary: {
        type: ctaSchema,
        default: () => ({ label: 'Explore Portfolio', to: '/portfolio' }),
      },
      ctaSecondary: {
        type: ctaSchema,
        default: () => ({ label: 'Contact Us', to: '/contact' }),
      },
    },
    featuredProjectIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
      },
    ],
    seoDefaults: {
      title: {
        type: String,
        trim: true,
        maxlength: 120,
        default: 'FrameCraft Studio — Photography, Films & Creative Visuals',
      },
      description: {
        type: String,
        trim: true,
        maxlength: 300,
        default: 'Photography, videography, cinematography, and editing studio based in Indore and Bhopal.',
      },
    },
  },
  { timestamps: true },
);

export const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
