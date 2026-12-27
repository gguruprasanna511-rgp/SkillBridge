import mongoose from 'mongoose'
import Student from './Student.js'

// Keep accounts in the existing students collection for backwards compatibility.
export default mongoose.model('User', Student.schema, 'students')
