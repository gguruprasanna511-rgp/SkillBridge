import Roadmap from '../models/Roadmap.js'
import AppError from '../utils/AppError.js'

export async function listRoadmaps(req, res) {
  const roadmaps = await Roadmap.find({ student: req.auth.studentId, archived: false }).sort({ updatedAt: -1 })
  res.json({ data: roadmaps })
}

export async function createRoadmap(req, res) {
  const items = (req.body.items || []).map((item) => ({
    title: item.title,
    description: item.description,
    skill: item.skill,
    estimatedHours: item.estimatedHours,
    status: 'planned',
  }))
  const roadmap = await Roadmap.create({
    title: req.body.title,
    targetCareer: req.body.targetCareer,
    items,
    student: req.auth.studentId,
  })
  res.status(201).json({ data: roadmap })
}

export async function updateRoadmap(req, res) {
  const roadmap = await Roadmap.findOne({ _id: req.params.roadmapId, student: req.auth.studentId })
  if (!roadmap) throw new AppError(404, 'Roadmap was not found.', 'ROADMAP_NOT_FOUND')
  if (req.body.title !== undefined) roadmap.title = req.body.title
  if (req.body.targetCareer !== undefined) roadmap.targetCareer = req.body.targetCareer
  await roadmap.save()
  res.json({ data: roadmap })
}

export async function completeRoadmapItem(req, res) {
  const roadmap = await Roadmap.findOne({ _id: req.params.roadmapId, student: req.auth.studentId })
  if (!roadmap) throw new AppError(404, 'Roadmap was not found.', 'ROADMAP_NOT_FOUND')
  const item = roadmap.items.id(req.params.itemId)
  if (!item) throw new AppError(404, 'Roadmap item was not found.', 'ROADMAP_ITEM_NOT_FOUND')
  item.status = 'completed'
  item.completedAt = new Date()
  await roadmap.save()
  res.json({ data: roadmap })
}

export async function updateRoadmapItemStatus(req, res) {
  const roadmap = await Roadmap.findOne({ _id: req.params.roadmapId, student: req.auth.studentId })
  if (!roadmap) throw new AppError(404, 'Roadmap was not found.', 'ROADMAP_NOT_FOUND')
  const item = roadmap.items.id(req.params.itemId)
  if (!item) throw new AppError(404, 'Roadmap item was not found.', 'ROADMAP_ITEM_NOT_FOUND')
  if (item.status === 'completed') {
    throw new AppError(409, 'Completed roadmap items cannot be reopened through this endpoint.', 'ROADMAP_ITEM_ALREADY_COMPLETED')
  }
  item.status = req.body.status
  await roadmap.save()
  res.json({ data: roadmap })
}
