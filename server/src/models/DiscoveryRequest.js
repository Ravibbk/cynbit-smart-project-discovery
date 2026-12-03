import mongoose from 'mongoose';
import {
  COMPANY_SIZES,
  DISCOVERY_GOALS,
  REQUEST_STATUSES,
  TIMELINES,
} from '../utils/validation.js';

const briefSubSchema = new mongoose.Schema(
  {
    summary: { type: String, required: true },
    recommendedService: { type: String, required: true },
    reasoning: { type: String, required: true },
    suggestedApproach: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 3 && arr.length <= 5,
        message: 'suggestedApproach must contain between 3 and 5 points.',
      },
    },
    nextStep: { type: String, required: true },
  },
  { _id: false }
);

const discoveryRequestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    company: { type: String, required: true, trim: true },
    phone: { type: String, default: '', trim: true },
    goal: { type: String, required: true, enum: DISCOVERY_GOALS },
    description: { type: String, required: true, trim: true },
    existingSystem: {
      hasExistingSystem: { type: Boolean, required: true },
      details: { type: String, default: '', trim: true },
    },
    timeline: { type: String, required: true, enum: TIMELINES },
    companySize: { type: String, required: true, enum: COMPANY_SIZES },
    recommendedService: { type: String, required: true, trim: true },
    brief: { type: briefSubSchema, required: true },
    aiGenerated: { type: Boolean, required: true, default: false },
    status: {
      type: String,
      required: true,
      enum: REQUEST_STATUSES,
      default: 'new',
    },
    idempotencyKey: {
      type: String,
      trim: true,
      default: undefined,
    },
  },
  {
    timestamps: true,
  }
);

discoveryRequestSchema.index({ createdAt: -1 });
discoveryRequestSchema.index({ status: 1, createdAt: -1 });
discoveryRequestSchema.index({ email: 1, createdAt: -1 });
discoveryRequestSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });

export const DiscoveryRequest =
  mongoose.models.DiscoveryRequest ||
  mongoose.model('DiscoveryRequest', discoveryRequestSchema);
