import mongoose from 'mongoose';

const mediaAssetSchema = new mongoose.Schema(
  {
    provider: {
      type: String,
      enum: ['cloudinary'],
      default: 'cloudinary',
      required: true,
    },
    providerAssetId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['image', 'video'],
      required: true,
    },
    secureUrl: {
      type: String,
      required: true,
      trim: true,
    },
    thumbnailUrl: {
      type: String,
      trim: true,
      default: null,
    },
    posterUrl: {
      type: String,
      trim: true,
      default: null,
    },
    width: {
      type: Number,
      default: null,
    },
    height: {
      type: Number,
      default: null,
    },
    duration: {
      type: Number,
      default: null,
    },
    bytes: {
      type: Number,
      required: true,
      min: 1,
    },
    altText: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
    },
    caption: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      default: null,
    },
  },
  { timestamps: true },
);

mediaAssetSchema.index({ type: 1, createdAt: -1 });

export const MediaAsset = mongoose.model('MediaAsset', mediaAssetSchema);
