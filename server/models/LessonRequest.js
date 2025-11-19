import mongoose from "mongoose";

const lessonRequestSchema = new mongoose.Schema({
  tutorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  learnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  topic: { type: String },
  message: { type: String },
  status: { type: String, default: 'pending' }, // pending, accepted, rejected
}, { timestamps: true });

export default mongoose.model('LessonRequest', lessonRequestSchema);
