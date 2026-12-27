import mongoose from 'mongoose'

const roadmapItemSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  skill: { type: String, trim: true, maxlength: 80, default: '' },
  estimatedHours: { type: Number, min: 0, max: 1000, default: 0 },
  status: { type: String, enum: ['planned', 'in_progress', 'completed'], default: 'planned' },
  completedAt: { type: Date, default: null },
}, { timestamps: true })

const roadmapSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  targetCareer: { type: String, required: true, trim: true, maxlength: 120 },
  items: { type: [roadmapItemSchema], default: [] },
  archived: { type: Boolean, default: false },
}, { timestamps: true })

export default mongoose.model('LearningRoadmap', roadmapSchema, 'roadmaps')
