import Achievement from '../models/Achievement.js'
import Certificate from '../models/Certificate.js'
import Project from '../models/Project.js'
import ProjectSubmission from '../models/ProjectSubmission.js'
import AppError from '../utils/AppError.js'
import { findProjectRecommendation, getProjectRecommendations } from '../services/projectRecommendations.js'
import pickFields from '../utils/pickFields.js'

export function listRecommendations(req, res) {
  res.json({ data: getProjectRecommendations({ skill: req.query.skill, difficulty: req.query.difficulty }) })
}

export async function listProjects(req, res) {
  const projects = await Project.find({ student: req.auth.studentId }).sort({ updatedAt: -1 })
  res.json({ data: projects })
}

export async function updateProject(req, res) {
  const project = await Project.findOneAndUpdate(
    { _id: req.params.projectId, student: req.auth.studentId },
    { $set: pickFields(req.body, ['title', 'description', 'skills', 'difficulty', 'estimatedHours']) },
    { new: true, runValidators: true },
  )
  if (!project) throw new AppError(404, 'Project was not found.', 'PROJECT_NOT_FOUND')
  res.json({ data: project })
}

export async function deleteProject(req, res) {
  const project = await Project.findOne({ _id: req.params.projectId, student: req.auth.studentId })
  if (!project) throw new AppError(404, 'Project was not found.', 'PROJECT_NOT_FOUND')
  if (await Certificate.exists({ project: project.id })) {
    throw new AppError(409, 'Projects with issued certificates cannot be deleted.', 'PROJECT_HAS_CERTIFICATE')
  }
  await Promise.all([
    ProjectSubmission.deleteMany({ project: project.id, user: req.auth.studentId }),
    project.deleteOne(),
  ])
  res.status(204).end()
}

export async function listSubmissions(req, res) {
  const project = await Project.findOne({ _id: req.params.projectId, student: req.auth.studentId }).select('_id')
  if (!project) throw new AppError(404, 'Project was not found.', 'PROJECT_NOT_FOUND')
  const submissions = await ProjectSubmission.find({ project: project.id, user: req.auth.studentId }).sort({ createdAt: -1 })
  res.json({ data: submissions })
}

export async function deleteSubmission(req, res) {
  const submission = await ProjectSubmission.findOneAndDelete({
    _id: req.params.submissionId,
    project: req.params.projectId,
    user: req.auth.studentId,
    status: 'submitted',
  })
  if (!submission) throw new AppError(404, 'Open project submission was not found.', 'SUBMISSION_NOT_FOUND')
  const latest = await ProjectSubmission.findOne({ project: req.params.projectId, user: req.auth.studentId }).sort({ createdAt: -1 })
  const project = await Project.findOne({ _id: req.params.projectId, student: req.auth.studentId })
  if (project && !latest) {
    project.submission = { url: '', description: '', submittedAt: null }
    project.status = 'in_progress'
    await project.save()
  }
  res.status(204).end()
}

export async function createProject(req, res) {
  const recommendation = req.body.recommendationId ? findProjectRecommendation(req.body.recommendationId) : null
  if (req.body.recommendationId && !recommendation) {
    throw new AppError(404, 'Project recommendation was not found.', 'RECOMMENDATION_NOT_FOUND')
  }
  const source = recommendation || req.body
  const project = await Project.create({
    title: req.body.title || source.title,
    description: req.body.description || source.description,
    skills: req.body.skills || source.skills,
    difficulty: req.body.difficulty || source.difficulty,
    estimatedHours: req.body.estimatedHours || source.estimatedHours,
    student: req.auth.studentId,
    status: 'planned',
  })
  res.status(201).json({ data: project })
}

export async function submitProject(req, res) {
  const project = await Project.findOne({ _id: req.params.projectId, student: req.auth.studentId })
  if (!project) throw new AppError(404, 'Project was not found.', 'PROJECT_NOT_FOUND')
  if (project.status === 'evaluated') throw new AppError(409, 'This project has already been evaluated.', 'PROJECT_ALREADY_EVALUATED')
  project.submission = { ...req.body, submittedAt: new Date() }
  project.status = 'submitted'
  await project.save()
  await ProjectSubmission.create({
    user: req.auth.studentId,
    project: project.id,
    url: project.submission.url,
    description: project.submission.description,
  })
  res.json({ data: project })
}

export async function evaluateProject(req, res) {
  const project = await Project.findOne({ _id: req.params.projectId, student: req.auth.studentId })
  if (!project) throw new AppError(404, 'Project was not found.', 'PROJECT_NOT_FOUND')
  if (project.status !== 'submitted') {
    throw new AppError(409, 'Submit project evidence before requesting an evaluation.', 'PROJECT_NOT_SUBMITTED')
  }

  const descriptionLength = project.submission.description.trim().length
  const hasUrl = Boolean(project.submission.url)
  const score = Math.min(100, Math.min(50, Math.floor(descriptionLength / 2)) + (hasUrl ? 30 : 0) + (project.skills.length ? 20 : 0))
  const feedback = [
    descriptionLength >= 100 ? 'Your reflection provides useful project context.' : 'Add more detail about your approach and what you learned.',
    hasUrl ? 'A project link is included for review.' : 'Include a working project URL to make your work easier to review.',
    project.skills.length ? 'Skills practiced are identified.' : 'Add the skills you practiced to connect this work to your profile.',
  ]
  project.evaluation = { score, feedback, method: 'automated-demo-rubric', evaluatedAt: new Date() }
  project.status = 'evaluated'
  await project.save()
  await ProjectSubmission.updateOne(
    { project: project.id, user: req.auth.studentId, status: 'submitted' },
    { $set: { status: 'evaluated', score, feedback, evaluatedAt: project.evaluation.evaluatedAt } },
  )

  if (score >= 70) {
    await Achievement.findOneAndUpdate(
      { student: req.auth.studentId, key: 'first-evaluated-project' },
      { $setOnInsert: { title: 'Project pioneer', description: 'Submitted and evaluated a project.', earnedAt: new Date(), metadata: { projectId: project.id } } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    )
  }

  res.json({ data: project, notice: 'This score uses a simple demo rubric; it is not AI or human-verified feedback.' })
}
