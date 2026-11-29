import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ['creator', 'supporter', 'admin'], default: 'supporter' },
  tokenVersion: { type: Number, default: 0 }
}, { timestamps: true });
userSchema.index({ email: 1 }, { unique: true });
export default mongoose.model('User', userSchema);
