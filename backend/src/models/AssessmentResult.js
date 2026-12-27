import mongoose from 'mongoose'

const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
  selectedOption: { type: Number, required: true, min: 0 },
  correct: { type: Boolean, required: true },
}, { _id: false })

const assessmentResultSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  assessment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment', required: true, index: true },
  answers: { type: [answerSchema], required: true },
  score: { type: Number, required: true, min: 0, max: 100 },
  questionCount: { type: Number, required: true, min: 1 },
  completedAt: { type: Date, default: Date.now },
}, { timestamps: true })

assessmentResultSchema.index({ user: 1, assessment: 1 }, { unique: true })

export default mongoose.model('AssessmentResult', assessmentResultSchema)
