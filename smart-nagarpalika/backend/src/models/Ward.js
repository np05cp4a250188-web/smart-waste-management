import mongoose from 'mongoose';

const wardSchema = new mongoose.Schema(
  {
    number: { type: Number, required: true, unique: true, min: 1 },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 300 },
  },
  { timestamps: true }
);

export default mongoose.model('Ward', wardSchema);
