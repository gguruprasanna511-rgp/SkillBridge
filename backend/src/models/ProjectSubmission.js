import mongoose from 'mongoose'

const projectSubmissionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  url: { type: String, trim: true, maxlength: 2048, default: '' },
  description: { type: String, trim: true, maxlength: 5000, default: '' },
  status: { type: String, enum: ['submitted', 'evaluated', 'needs_revision'], default: 'submitted' },
  score: { type: Number, min: 0, max: 100, default: null },
  feedback: { type: [{ type: String, trim: true, maxlength: 1000 }], default: [] },
  evaluatedAt: { type: Date, default: null },
}, { timestamps: true })

projectSubmissionSchema.index({ user: 1, project: 1, createdAt: -1 })

export default mongoose.model('ProjectSubmission', projectSubmissionSchema)
