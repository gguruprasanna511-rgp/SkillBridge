import mongoose from 'mongoose'

const questionSchema = new mongoose.Schema({
  prompt: { type: String, required: true, trim: true, maxlength: 1000 },
  options: [{ type: String, required: true, trim: true, maxlength: 300 }],
  correctOption: { type: Number, required: true, min: 0 },
  skillName: { type: String, trim: true, maxlength: 80, default: '' },
}, { _id: true })

const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
  selectedOption: { type: Number, required: true, min: 0 },
}, { _id: false })

const assessmentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  questions: { type: [questionSchema], required: true, validate: [(value) => value.length > 0, 'At least one question is required.'] },
  answers: { type: [answerSchema], default: [] },
  score: { type: Number, min: 0, max: 100, default: null },
  status: { type: String, enum: ['open', 'completed'], default: 'open' },
  completedAt: { type: Date, default: null },
}, { timestamps: true })

export default mongoose.model('Assessment', assessmentSchema)
