import Achievement from '../models/Achievement.js'
import AppError from '../utils/AppError.js'
import pickFields from '../utils/pickFields.js'

export async function listAchievements(req, res) {
  res.json({ data: await Achievement.find({ student: req.auth.studentId }).sort({ earnedAt: -1 }) })
}

export async function createAchievement(req, res) {
  const achievement = await Achievement.create({
    student: req.body.studentId,
    key: req.body.key,
    title: req.body.title,
    description: req.body.description,
    metadata: req.body.metadata,
  })
  res.status(201).json({ data: achievement })
}

export async function updateAchievement(req, res) {
  const achievement = await Achievement.findByIdAndUpdate(
    req.params.achievementId,
    { $set: pickFields(req.body, ['title', 'description', 'metadata']) },
    { new: true, runValidators: true },
  )
  if (!achievement) throw new AppError(404, 'Achievement was not found.', 'ACHIEVEMENT_NOT_FOUND')
  res.json({ data: achievement })
}

export async function deleteAchievement(req, res) {
  const achievement = await Achievement.findByIdAndDelete(req.params.achievementId)
  if (!achievement) throw new AppError(404, 'Achievement was not found.', 'ACHIEVEMENT_NOT_FOUND')
  res.status(204).end()
}
