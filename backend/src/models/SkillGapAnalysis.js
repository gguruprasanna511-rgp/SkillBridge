import mongoose from 'mongoose'

const gapSchema = new mongoose.Schema({
  skillName: { type: String, required: true, trim: true, maxlength: 80 },
  currentLevel: { type: String, enum: ['Not assessed', 'Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Not assessed' },
  targetLevel: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], required: true },
  importance: { type: String, enum: ['Core', 'Important', 'Optional'], default: 'Important' },
  status: { type: String, enum: ['missing', 'developing', 'matched'], required: true },
}, { _id: false })

const skillGapAnalysisSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  careerGoal: { type: mongoose.Schema.Types.ObjectId, ref: 'CareerGoal', default: null },
  targetCareer: { type: String, required: true, trim: true, maxlength: 120 },
  skills: { type: [gapSchema], default: [] },
  explanation: { type: String, trim: true, maxlength: 2000, default: '' },
  analyzedAt: { type: Date, default: Date.now },
}, { timestamps: true })

export default mongoose.model('SkillGapAnalysis', skillGapAnalysisSchema)
