import mongoose from 'mongoose';
import {
  HEURISTIC_DISCLAIMER,
  RISK_CLASSIFICATIONS,
  RISK_THRESHOLDS,
} from '../utils/riskScoring.js';

const indicatorSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      trim: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    severity: {
      type: String,
      required: true,
      enum: ['low', 'medium', 'high'],
    },
    points: {
      type: Number,
      required: true,
      min: 0,
      max: RISK_THRESHOLDS.MAX_SCORE,
    },
    explanation: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

const scanSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: [true, 'Scan type is required.'],
      enum: {
        values: ['url', 'message'],
        message: 'Scan type must be either "url" or "message".',
      },
    },
    input: {
      type: String,
      required: [true, 'Scan input cannot be empty.'],
      trim: true,
      minlength: [1, 'Scan input cannot be empty.'],
      maxlength: [10000, 'Scan input cannot exceed 10000 characters.'],
    },
    riskScore: {
      type: Number,
      required: [true, 'Risk score is required.'],
      min: [0, 'Risk score must be at least 0.'],
      max: [RISK_THRESHOLDS.MAX_SCORE, 'Risk score cannot exceed 100.'],
    },
    classification: {
      type: String,
      required: [true, 'Risk classification is required.'],
      enum: {
        values: [
          RISK_CLASSIFICATIONS.LOW,
          RISK_CLASSIFICATIONS.SUSPICIOUS,
          RISK_CLASSIFICATIONS.HIGH,
        ],
        message: 'Classification must be Low Risk, Suspicious, or High Risk.',
      },
    },
    indicators: {
      type: [indicatorSchema],
      default: [],
    },
    explanation: {
      type: String,
      required: [true, 'Analysis explanation is required.'],
      trim: true,
      minlength: [1, 'Analysis explanation cannot be empty.'],
    },
    recommendations: {
      type: [String],
      default: [],
    },
    disclaimer: {
      type: String,
      default: HEURISTIC_DISCLAIMER,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for fast dashboard aggregations, chronological history, and filtered queries
scanSchema.index({ createdAt: -1 });
scanSchema.index({ type: 1, createdAt: -1 });
scanSchema.index({ classification: 1, createdAt: -1 });

const Scan = mongoose.model('Scan', scanSchema);

export default Scan;
