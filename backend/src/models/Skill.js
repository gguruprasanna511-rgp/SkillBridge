import mongoose from 'mongoose'

const skillSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  category: { type: String, trim: true, maxlength: 80, default: 'General' },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Beginner' },
  evidence: { type: String, trim: true, maxlength: 1000, default: '' },
  assessedAt: { type: Date, default: null },
}, { timestamps: true })

skillSchema.index({ user: 1, name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } })

export default mongoose.model('Skill', skillSchema)
