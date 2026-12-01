import mongoose from 'mongoose';

export const STATUSES = ['Pending', 'In Progress', 'Resolved'];

const complaintSchema = new mongoose.Schema(
  {
    citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ward: { type: mongoose.Schema.Types.ObjectId, ref: 'Ward', required: true },
    tole: { type: String, trim: true, maxlength: 80 },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    image: { type: String }, // Cloudinary URL
    imagePublicId: { type: String, select: false }, // needed to delete the image from Cloudinary
    status: { type: String, enum: STATUSES, default: 'Pending' },
    adminNote: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

export default mongoose.model('Complaint', complaintSchema);
