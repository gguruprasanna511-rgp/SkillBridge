import LearningResource from '../models/LearningResource.js'
import AppError from '../utils/AppError.js'
import pickFields from '../utils/pickFields.js'

export async function listResources(req, res) {
  const filter = { active: true }
  if (req.query.skill) filter.skills = { $in: [req.query.skill] }
  if (req.query.format) filter.format = req.query.format
  res.json({ data: await LearningResource.find(filter).sort({ createdAt: -1 }) })
}

export async function createResource(req, res) {
  const resource = await LearningResource.create(req.body)
  res.status(201).json({ data: resource })
}

export async function updateResource(req, res) {
  const resource = await LearningResource.findByIdAndUpdate(
    req.params.resourceId,
    { $set: pickFields(req.body, ['title', 'description', 'provider', 'url', 'skills', 'format', 'level', 'estimatedMinutes', 'active']) },
    { new: true, runValidators: true },
  )
  if (!resource) throw new AppError(404, 'Learning resource was not found.', 'RESOURCE_NOT_FOUND')
  res.json({ data: resource })
}

export async function deleteResource(req, res) {
  const resource = await LearningResource.findByIdAndDelete(req.params.resourceId)
  if (!resource) throw new AppError(404, 'Learning resource was not found.', 'RESOURCE_NOT_FOUND')
  res.status(204).end()
}
