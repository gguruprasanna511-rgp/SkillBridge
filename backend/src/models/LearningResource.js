import mongoose from 'mongoose'

const learningResourceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  provider: { type: String, trim: true, maxlength: 160, default: '' },
  url: { type: String, required: true, trim: true, maxlength: 2048 },
  skills: { type: [{ type: String, trim: true, maxlength: 80 }], default: [] },
  format: { type: String, enum: ['article', 'course', 'video', 'workshop', 'documentation'], default: 'article' },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  estimatedMinutes: { type: Number, min: 1, max: 100000, default: null },
  active: { type: Boolean, default: true, index: true },
}, { timestamps: true })

export default mongoose.model('LearningResource', learningResourceSchema)
