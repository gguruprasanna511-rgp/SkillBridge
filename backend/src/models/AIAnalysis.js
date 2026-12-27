import mongoose from 'mongoose'

const aiAnalysisSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null },
  type: {
    type: String,
    enum: [
      'skill_gap',
      'career_recommendation',
      'learning_roadmap',
      'resource_recommendation',
      'project_recommendation',
      'project_evaluation',
      'readiness_report',
    ],
    required: true,
    index: true,
  },
  targetCareer: { type: String, required: true, trim: true, maxlength: 120 },
  inputSnapshot: { type: mongoose.Schema.Types.Mixed, required: true },
  result: { type: mongoose.Schema.Types.Mixed, required: true },
  provider: { type: String, required: true, default: 'openai-compatible' },
  model: { type: String, required: true, maxlength: 120 },
}, { timestamps: true })

aiAnalysisSchema.index({ user: 1, type: 1, createdAt: -1 })

export default mongoose.model('AIAnalysis', aiAnalysisSchema)
