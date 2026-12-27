import mongoose from 'mongoose'

const educationSchema = new mongoose.Schema({
  institution: { type: String, required: true, trim: true, maxlength: 160 },
  degree: { type: String, trim: true, maxlength: 120, default: '' },
  fieldOfStudy: { type: String, trim: true, maxlength: 120, default: '' },
  startYear: { type: Number, min: 1900, max: 2200 },
  endYear: { type: Number, min: 1900, max: 2200 },
}, { _id: true })

const studentProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  headline: { type: String, trim: true, maxlength: 160, default: '' },
  phone: { type: String, trim: true, maxlength: 40, default: '' },
  location: { type: String, trim: true, maxlength: 120, default: '' },
  bio: { type: String, trim: true, maxlength: 2000, default: '' },
  education: { type: [educationSchema], default: [] },
  careerInterests: { type: [{ type: String, trim: true, maxlength: 120 }], default: [] },
  targetCareer: { type: String, trim: true, maxlength: 120, default: 'Frontend developer' },
  experienceYears: { type: Number, min: 0, max: 50, default: 0 },
  portfolioUrl: { type: String, trim: true, maxlength: 2048, default: '' },
}, { timestamps: true })

export default mongoose.model('StudentProfile', studentProfileSchema)
