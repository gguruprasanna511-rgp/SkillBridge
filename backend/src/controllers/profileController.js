import Student from '../models/Student.js'
import StudentProfile from '../models/StudentProfile.js'
import AppError from '../utils/AppError.js'
import pickFields from '../utils/pickFields.js'

const editableProfileFields = [
  'headline', 'phone', 'location', 'bio', 'education', 'careerInterests', 'targetCareer', 'experienceYears', 'portfolioUrl',
]

export async function getProfile(req, res) {
  const [student, profile] = await Promise.all([
    Student.findById(req.auth.studentId),
    StudentProfile.findOne({ user: req.auth.studentId }),
  ])
  if (!student) throw new AppError(404, 'Student account was not found.', 'STUDENT_NOT_FOUND')
  res.json({ data: { ...student.toJSON(), profile: profile || student.profile } })
}

export async function updateProfile(req, res) {
  const updates = {}
  if (req.body.name !== undefined) updates.name = req.body.name
  const profileUpdates = req.body.profile ? pickFields(req.body.profile, editableProfileFields) : {}
  if (Object.keys(profileUpdates).length) {
    for (const [field, value] of Object.entries(profileUpdates)) {
      updates[`profile.${field}`] = value
    }
  }
  const [student, profile] = await Promise.all([
    Student.findByIdAndUpdate(req.auth.studentId, { $set: updates }, { new: true, runValidators: true, context: 'query' }),
    StudentProfile.findOneAndUpdate(
      { user: req.auth.studentId },
      { $set: profileUpdates, $setOnInsert: { user: req.auth.studentId } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ),
  ])
  if (!student) throw new AppError(404, 'Student account was not found.', 'STUDENT_NOT_FOUND')
  res.json({ data: { ...student.toJSON(), profile } })
}
