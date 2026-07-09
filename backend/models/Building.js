import mongoose from 'mongoose';

/**
 * Building Schema
 * Represents a physical location on campus (academic block, hostel, ATM, etc.)
 */
const buildingSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Building name is required'],
      unique: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['academic', 'hostel', 'canteen', 'atm', 'parking', 'medical', 'library', 'lab', 'gate', 'exit', 'admin'],
      lowercase: true,
    },
    latitude: { type: Number, default: 0 },
    longitude: { type: Number, default: 0 },
    // SVG canvas coordinates for the custom map renderer
    svgX: { type: Number, required: true },
    svgY: { type: Number, required: true },
    isEmergencyExit: { type: Boolean, default: false },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Building', buildingSchema);
