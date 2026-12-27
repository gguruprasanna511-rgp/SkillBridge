import mongoose from 'mongoose'

const contactMessageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  topic: { type: String, required: true, enum: ['Product question', 'Account support', 'Accessibility', 'Feedback'] },
  message: { type: String, required: true, trim: true, minlength: 10, maxlength: 5000 },
}, { timestamps: true })

export default mongoose.model('ContactMessage', contactMessageSchema)
