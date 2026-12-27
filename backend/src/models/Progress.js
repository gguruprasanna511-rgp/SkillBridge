import mongoose from 'mongoose'

const progressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  roadmap: { type: mongoose.Schema.Types.ObjectId, ref: 'LearningRoadmap', default: null },
  roadmapItem: { type: mongoose.Schema.Types.ObjectId },
  resource: { type: mongoose.Schema.Types.ObjectId, ref: 'LearningResource', default: null },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null },
  activity: { type: String, required: true, trim: true, maxlength: 160 },
  minutesSpent: { type: Number, min: 0, max: 100000, default: 0 },
  completedAt: { type: Date, default: null },
  notes: { type: String, trim: true, maxlength: 1000, default: '' },
}, { timestamps: true })

progressSchema.index({ user: 1, createdAt: -1 })

export default mongoose.model('Progress', progressSchema)
