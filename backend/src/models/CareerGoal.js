import mongoose from 'mongoose'

const careerGoalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  industry: { type: String, trim: true, maxlength: 120, default: '' },
  targetLevel: { type: String, enum: ['Entry', 'Junior', 'Mid', 'Senior', 'Lead'], default: 'Entry' },
  targetDate: { type: Date, default: null },
  notes: { type: String, trim: true, maxlength: 1000, default: '' },
  status: { type: String, enum: ['active', 'paused', 'achieved'], default: 'active' },
}, { timestamps: true })

careerGoalSchema.index({ user: 1, status: 1 })

export default mongoose.model('CareerGoal', careerGoalSchema)
