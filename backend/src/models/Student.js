import mongoose from 'mongoose'

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  category: { type: String, trim: true, maxlength: 80, default: 'General' },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Beginner' },
  evidence: { type: String, trim: true, maxlength: 1000, default: '' },
  assessedAt: { type: Date, default: null },
}, { timestamps: true })

const educationSchema = new mongoose.Schema({
  institution: { type: String, trim: true, maxlength: 160, default: '' },
  degree: { type: String, trim: true, maxlength: 120, default: '' },
  fieldOfStudy: { type: String, trim: true, maxlength: 120, default: '' },
  startYear: { type: Number, min: 1900, max: 2200 },
  endYear: { type: Number, min: 1900, max: 2200 },
}, { _id: true })

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'admin'], default: 'student', select: false },
  profile: {
    headline: { type: String, trim: true, maxlength: 160, default: '' },
    phone: { type: String, trim: true, maxlength: 40, default: '' },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    bio: { type: String, trim: true, maxlength: 2000, default: '' },
    education: { type: [educationSchema], default: [] },
    careerInterests: { type: [String], default: [] },
    targetCareer: { type: String, trim: true, maxlength: 120, default: 'Frontend developer' },
    experienceYears: { type: Number, min: 0, max: 50, default: 0 },
  },
  skills: { type: [skillSchema], default: [] },
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform(_document, record) {
      delete record.passwordHash
      delete record.role
      delete record.__v
      return record
    },
  },
  toObject: { virtuals: true },
})

export default mongoose.model('Student', studentSchema, 'students')
