import mongoose from 'mongoose';

/**
 * Road Schema
 * Represents a weighted, bidirectional road between two campus buildings.
 * Blocked roads are excluded from pathfinding algorithms.
 */
const roadSchema = new mongoose.Schema(
  {
    from: {
      type: String,
      required: [true, '"from" building name is required'],
      ref: 'Building',
    },
    to: {
      type: String,
      required: [true, '"to" building name is required'],
      ref: 'Building',
    },
    distance: {
      type: Number,
      required: true,
      min: [1, 'Distance must be at least 1 metre'],
    },
    // When true, this road is excluded from all routing algorithms
    blocked: { type: Boolean, default: false },
    // Smooth, step-free path suitable for wheelchair users
    wheelchairAccessible: { type: Boolean, default: true },
    // Simulated congestion level: 1 (clear) – 5 (heavy)
    congestion: { type: Number, default: 1, min: 1, max: 5 },
  },
  { timestamps: true }
);

// Compound index so we can quickly look up a road by both endpoints
roadSchema.index({ from: 1, to: 1 }, { unique: true });

export default mongoose.model('Road', roadSchema);
