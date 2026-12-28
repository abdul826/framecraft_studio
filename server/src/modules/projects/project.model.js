import mongoose from 'mongoose';

const projectMediaItemSchema = new mongoose.Schema(
  {
    mediaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MediaAsset',
      required: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    caption: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    altText: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
    },
  },
  { _id: false },
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    previousSlugs: {
      type: [String],
      default: [],
      index: true,
    },
    summary: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: 140,
      default: '',
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    coverMediaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MediaAsset',
      default: null,
    },
    mediaItems: {
      type: [projectMediaItemSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    seoTitle: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    seoDescription: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

projectSchema.index({ status: 1, categoryId: 1, publishedAt: -1 });
projectSchema.index({ status: 1, isFeatured: 1, sortOrder: 1 });

export const Project = mongoose.model('Project', projectSchema);
