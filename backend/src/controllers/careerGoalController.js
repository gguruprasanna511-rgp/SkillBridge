import CareerGoal from '../models/CareerGoal.js'
import AppError from '../utils/AppError.js'
import pickFields from '../utils/pickFields.js'
import { careerCatalog } from '../utils/careerCatalog.js'

export function listCareerOptions(req, res) {
  res.json({
    data: Object.entries(careerCatalog).map(([title, skills]) => ({
      title: title.replace(/\b\w/g, (letter) => letter.toUpperCase()),
      skills,
    })),
  })
}

export async function listCareerGoals(req, res) {
  res.json({ data: await CareerGoal.find({ user: req.auth.studentId }).sort({ updatedAt: -1 }) })
}

export async function createCareerGoal(req, res) {
  const goal = await CareerGoal.create({ ...req.body, user: req.auth.studentId })
  res.status(201).json({ data: goal })
}

export async function updateCareerGoal(req, res) {
  const goal = await CareerGoal.findOneAndUpdate(
    { _id: req.params.goalId, user: req.auth.studentId },
    { $set: pickFields(req.body, ['title', 'industry', 'targetLevel', 'targetDate', 'notes', 'status']) },
    { new: true, runValidators: true },
  )
  if (!goal) throw new AppError(404, 'Career goal was not found.', 'CAREER_GOAL_NOT_FOUND')
  res.json({ data: goal })
}

export async function deleteCareerGoal(req, res) {
  const goal = await CareerGoal.findOneAndDelete({ _id: req.params.goalId, user: req.auth.studentId })
  if (!goal) throw new AppError(404, 'Career goal was not found.', 'CAREER_GOAL_NOT_FOUND')
  res.status(204).end()
}
