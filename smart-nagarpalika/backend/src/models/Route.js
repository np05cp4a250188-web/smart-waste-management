import mongoose from 'mongoose';

export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const WASTE_TYPES = ['organic', 'dry', 'mixed'];

const routeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    ward: { type: mongoose.Schema.Types.ObjectId, ref: 'Ward', required: true },
    streets: [{ type: String, trim: true, maxlength: 80 }],
    collectionDays: [{ type: String, enum: DAYS }],
    wasteType: { type: String, enum: WASTE_TYPES, default: 'mixed' },
    startTime: { type: String, trim: true },
    vehicle: { type: String, trim: true, maxlength: 40 },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Route', routeSchema);
