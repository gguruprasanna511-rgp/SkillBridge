import Progress from '../models/Progress.js'
import AppError from '../utils/AppError.js'
import pickFields from '../utils/pickFields.js'

export async function listProgressEntries(req, res) {
  const entries = await Progress.find({ user: req.auth.studentId }).sort({ createdAt: -1 }).limit(200)
  res.json({ data: entries })
}

export async function createProgressEntry(req, res) {
  const entry = await Progress.create({ ...req.body, user: req.auth.studentId })
  res.status(201).json({ data: entry })
}

export async function updateProgressEntry(req, res) {
  const entry = await Progress.findOneAndUpdate(
    { _id: req.params.entryId, user: req.auth.studentId },
    { $set: pickFields(req.body, ['activity', 'minutesSpent', 'completedAt', 'notes', 'roadmap', 'roadmapItem', 'resource', 'project']) },
    { new: true, runValidators: true },
  )
  if (!entry) throw new AppError(404, 'Progress entry was not found.', 'PROGRESS_NOT_FOUND')
  res.json({ data: entry })
}

export async function deleteProgressEntry(req, res) {
  const entry = await Progress.findOneAndDelete({ _id: req.params.entryId, user: req.auth.studentId })
  if (!entry) throw new AppError(404, 'Progress entry was not found.', 'PROGRESS_NOT_FOUND')
  res.status(204).end()
}
