import mongoose from 'mongoose';

const blockSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date },
});

// One task per route per day. `date` is a YYYY-MM-DD string in the municipality's timezone.
const taskSchema = new mongoose.Schema(
  {
    route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route', required: true },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    blocks: [blockSchema],
  },
  { timestamps: true }
);

taskSchema.index({ route: 1, date: 1 }, { unique: true });
taskSchema.index({ driver: 1, date: 1 });

export default mongoose.model('Task', taskSchema);
