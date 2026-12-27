import mongoose from 'mongoose'

const certificateSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  skills: { type: [String], default: [] },
  verificationCode: { type: String, required: true, unique: true },
  issuedAt: { type: Date, default: Date.now },
  revokedAt: { type: Date, default: null },
}, { timestamps: true })

certificateSchema.index({ student: 1, project: 1 }, { unique: true })

export default mongoose.model('Certificate', certificateSchema)
