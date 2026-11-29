import mongoose from 'mongoose';
const campaignSchema = new mongoose.Schema({
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, minlength: 5, maxlength: 120 },
  description: { type: String, required: true, minlength: 20, maxlength: 5000 },
  category: { type: String, required: true, enum: ['Education', 'Health', 'Environment', 'Community', 'Technology', 'Other'] },
  goal: { type: Number, required: true, min: 1 },
  deadline: { type: Date, required: true },
  imageUrl: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'completed'], default: 'pending', index: true },
  rejectionReason: { type: String, default: '' }
}, { timestamps: true });
campaignSchema.index({ status: 1, category: 1, deadline: 1 });
export default mongoose.model('Campaign', campaignSchema);
