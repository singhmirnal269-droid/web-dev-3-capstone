import mongoose from 'mongoose';
const pledgeSchema = new mongoose.Schema({
  campaign: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', required: true, index: true },
  supporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  amount: { type: Number, required: true, min: 1, max: 10000000 },
  paymentStatus: { type: String, enum: ['mock-success'], default: 'mock-success' },
  reference: { type: String, required: true, unique: true }
}, { timestamps: true });
pledgeSchema.index({ campaign: 1, supporter: 1 });
export default mongoose.model('Pledge', pledgeSchema);
