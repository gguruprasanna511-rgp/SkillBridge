import mongoose from 'mongoose'

const projectSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, required: true, trim: true, maxlength: 3000 },
  skills: { type: [String], default: [] },
  difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  estimatedHours: { type: Number, min: 0, max: 1000, default: 0 },
  status: { type: String, enum: ['planned', 'in_progress', 'submitted', 'evaluated'], default: 'planned' },
  submission: {
    url: { type: String, trim: true, maxlength: 2048, default: '' },
    description: { type: String, trim: true, maxlength: 5000, default: '' },
    submittedAt: { type: Date, default: null },
  },
  evaluation: {
    score: { type: Number, min: 0, max: 100, default: null },
    feedback: { type: [String], default: [] },
    method: { type: String, default: '' },
    evaluatedAt: { type: Date, default: null },
  },
}, { timestamps: true })

export default mongoose.model('Project', projectSchema)
