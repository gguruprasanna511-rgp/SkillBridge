import AIAnalysis from '../models/AIAnalysis.js'
import CareerGoal from '../models/CareerGoal.js'
import LearningResource from '../models/LearningResource.js'
import Project from '../models/Project.js'
import Roadmap from '../models/Roadmap.js'
import Skill from '../models/Skill.js'
import Student from '../models/Student.js'
import StudentProfile from '../models/StudentProfile.js'
import AppError from '../utils/AppError.js'
import { careerCatalog, proficiencyValue } from '../utils/careerCatalog.js'
import { getProjectRecommendations } from '../services/projectRecommendations.js'
import {
  evaluateProjectAssistant,
  generateLearningRoadmap,
  generateReadinessReport,
  generateSkillGap,
  recommendCareers,
  recommendProjects,
  recommendResources,
} from '../services/aiAnalysisService.js'

const levelNames = ['Not assessed', 'Beginner', 'Intermediate', 'Advanced', 'Expert']

function cleanSkillName(value) {
  return String(value || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80)
}

function educationLevel(profile) {
  const degree = profile.education?.[0]?.degree || ''
  if (!degree) return 'Not specified'
  if (/ph\.?d|doctor/i.test(degree)) return 'Doctoral'
  if (/master|mba|msc|m\.s\.|ma\b/i.test(degree)) return 'Postgraduate'
  if (/bachelor|bsc|b\.s\.|ba\b|undergrad/i.test(degree)) return 'Undergraduate'
  if (/high school|secondary/i.test(degree)) return 'Secondary'
  return 'Other'
}

function displayCareer(key) {
  return key.replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function resolveCareer(requested, fallback) {
  const candidate = String(requested || fallback || '').trim().toLowerCase()
  const key = Object.keys(careerCatalog).find((career) => career.toLowerCase() === candidate)
  if (!key) {
    throw new AppError(400, `Choose one of the supported career paths: ${Object.keys(careerCatalog).map(displayCareer).join(', ')}.`, 'UNSUPPORTED_CAREER')
  }
  return { key, title: displayCareer(key) }
}

function buildSkillSet(student, normalizedSkills) {
  const skills = new Map()
  for (const skill of student.skills || []) {
    const name = cleanSkillName(skill.name)
    if (name) skills.set(name.toLowerCase(), { name, level: levelNames.includes(skill.level) ? skill.level : 'Not assessed' })
  }
  for (const skill of normalizedSkills) {
    const name = cleanSkillName(skill.name)
    if (name) skills.set(name.toLowerCase(), { name, level: levelNames.includes(skill.level) ? skill.level : 'Not assessed' })
  }
  return [...skills.values()].slice(0, 60)
}

function evaluateRequirements(requirements, skills) {
  const skillMap = new Map(skills.map((skill) => [skill.name.toLowerCase(), skill]))
  return requirements.map((requirement) => {
    const current = skillMap.get(requirement.name.toLowerCase())
    const currentLevel = current?.level || 'Not assessed'
    const gap = Math.max(0, proficiencyValue(requirement.targetLevel) - proficiencyValue(current?.level || 'Not assessed'))
    return {
      name: requirement.name,
      currentLevel,
      targetLevel: requirement.targetLevel,
      importance: requirement.importance,
      gap,
      status: !current ? 'missing' : gap ? 'developing' : 'matched',
    }
  })
}

async function loadCareerContext(studentId, requestedCareer) {
  const [student, profileRecord, normalizedSkills, activeGoal] = await Promise.all([
    Student.findById(studentId).select('profile skills'),
    StudentProfile.findOne({ user: studentId }),
    Skill.find({ user: studentId }).select('name level').limit(60),
    CareerGoal.findOne({ user: studentId, status: 'active' }).select('title'),
  ])
  if (!student) throw new AppError(404, 'Student account was not found.', 'STUDENT_NOT_FOUND')

  const profile = profileRecord || student.profile || {}
  const target = resolveCareer(requestedCareer, profile.targetCareer || activeGoal?.title)
  const skills = buildSkillSet(student, normalizedSkills)
  const requiredSkills = evaluateRequirements(careerCatalog[target.key], skills)
  const safeYears = Number(profile.experienceYears)
  const context = {
    targetCareer: target.title,
    educationLevel: educationLevel(profile),
    experienceYears: Number.isFinite(safeYears) ? Math.min(50, Math.max(0, safeYears)) : 0,
    skills,
    requiredSkills,
  }
  return { context, profile, skills }
}

async function saveAnalysis(req, { type, targetCareer, inputSnapshot, result, project = null }) {
  const client = req.app.locals.aiClient
  const analysis = await AIAnalysis.create({
    user: req.auth.studentId,
    project,
    type,
    targetCareer,
    inputSnapshot,
    result,
    provider: 'openai-compatible',
    model: client.model,
  })
  return {
    id: analysis.id,
    type: analysis.type,
    targetCareer: analysis.targetCareer,
    result: analysis.result,
    createdAt: analysis.createdAt,
  }
}

function getAiClient(req) {
  const client = req.app.locals.aiClient
  client.assertConfigured()
  return client
}

export async function createSkillGapReport(req, res) {
  const aiClient = getAiClient(req)
  const { context } = await loadCareerContext(req.auth.studentId, req.body.targetCareer)
  const assistant = await generateSkillGap(context, aiClient)
  const result = {
    targetCareer: context.targetCareer,
    skills: context.requiredSkills,
    summary: assistant.summary,
    priorityOrder: assistant.priorityOrder,
  }
  const analysis = await saveAnalysis(req, {
    type: 'skill_gap',
    targetCareer: context.targetCareer,
    inputSnapshot: context,
    result,
  })
  res.status(201).json({ data: analysis })
}

export async function createCareerRecommendations(req, res) {
  const aiClient = getAiClient(req)
  const { context, skills } = await loadCareerContext(req.auth.studentId, req.body.targetCareer)
  const careerOptions = Object.entries(careerCatalog).map(([key, requirements]) => ({
    title: displayCareer(key),
    requiredSkills: evaluateRequirements(requirements, skills),
  }))
  const inputSnapshot = { ...context, careerOptions }
  const result = await recommendCareers(inputSnapshot, aiClient)
  const analysis = await saveAnalysis(req, {
    type: 'career_recommendation',
    targetCareer: context.targetCareer,
    inputSnapshot,
    result,
  })
  res.status(201).json({ data: analysis })
}

export async function createPersonalizedRoadmap(req, res) {
  const aiClient = getAiClient(req)
  const { context } = await loadCareerContext(req.auth.studentId, req.body.targetCareer)
  const generated = await generateLearningRoadmap(context, aiClient)
  const roadmap = await Roadmap.create({
    student: req.auth.studentId,
    title: generated.title,
    targetCareer: context.targetCareer,
    items: generated.items.map((item) => ({
      ...item,
      status: 'planned',
    })),
  })
  const result = { ...generated, roadmapId: roadmap.id }
  const analysis = await saveAnalysis(req, {
    type: 'learning_roadmap',
    targetCareer: context.targetCareer,
    inputSnapshot: context,
    result,
  })
  res.status(201).json({ data: analysis })
}

export async function createResourceRecommendations(req, res) {
  const aiClient = getAiClient(req)
  const { context } = await loadCareerContext(req.auth.studentId, req.body.targetCareer)
  const resources = await LearningResource.find({ active: true })
    .select('_id title skills format level description provider url estimatedMinutes')
    .sort({ title: 1 })
    .limit(50)
    .lean()
  const result = await recommendResources(context, resources, aiClient)
  const analysis = await saveAnalysis(req, {
    type: 'resource_recommendation',
    targetCareer: context.targetCareer,
    inputSnapshot: context,
    result,
  })
  res.status(201).json({ data: analysis })
}

export async function createProjectRecommendations(req, res) {
  const aiClient = getAiClient(req)
  const { context } = await loadCareerContext(req.auth.studentId, req.body.targetCareer)
  const projectCatalog = getProjectRecommendations()
  const result = await recommendProjects(context, projectCatalog, aiClient)
  const analysis = await saveAnalysis(req, {
    type: 'project_recommendation',
    targetCareer: context.targetCareer,
    inputSnapshot: context,
    result,
  })
  res.status(201).json({ data: analysis })
}

export async function createProjectEvaluation(req, res) {
  const aiClient = getAiClient(req)
  const project = await Project.findOne({ _id: req.body.projectId, student: req.auth.studentId })
  if (!project) throw new AppError(404, 'Project was not found.', 'PROJECT_NOT_FOUND')
  const { context } = await loadCareerContext(req.auth.studentId)
  const projectContext = {
    targetCareer: context.targetCareer,
    title: project.title,
    skills: project.skills.slice(0, 30).map(cleanSkillName).filter(Boolean),
    difficulty: project.difficulty,
  }
  const evidenceSummary = req.body.evidenceSummary.trim().slice(0, 2500)
  const result = await evaluateProjectAssistant(projectContext, evidenceSummary, aiClient)
  const analysis = await saveAnalysis(req, {
    type: 'project_evaluation',
    targetCareer: context.targetCareer,
    inputSnapshot: { ...projectContext, evidenceLength: evidenceSummary.length },
    result,
    project: project.id,
  })
  res.status(201).json({ data: analysis })
}

export async function createReadinessReport(req, res) {
  const aiClient = getAiClient(req)
  const { context } = await loadCareerContext(req.auth.studentId, req.body.targetCareer)
  const [roadmaps, evaluatedProjects] = await Promise.all([
    Roadmap.find({ student: req.auth.studentId, archived: false }).select('items').lean(),
    Project.countDocuments({ student: req.auth.studentId, status: 'evaluated' }),
  ])
  const roadmapItems = roadmaps.flatMap((roadmap) => roadmap.items || [])
  const completedItems = roadmapItems.filter((item) => item.status === 'completed').length
  const matchedSkills = context.requiredSkills.filter((skill) => skill.status === 'matched').length
  const metrics = {
    skillCoverage: context.requiredSkills.length ? (matchedSkills / context.requiredSkills.length) * 100 : 0,
    roadmapCompletion: roadmapItems.length ? (completedItems / roadmapItems.length) * 100 : 0,
    evaluatedProjects,
  }
  const inputSnapshot = { ...context, metrics }
  const result = await generateReadinessReport(context, metrics, aiClient)
  const analysis = await saveAnalysis(req, {
    type: 'readiness_report',
    targetCareer: context.targetCareer,
    inputSnapshot,
    result,
  })
  res.status(201).json({ data: analysis })
}

export async function listAiAnalysisHistory(req, res) {
  const filter = { user: req.auth.studentId }
  if (req.query.type) filter.type = req.query.type
  const analyses = await AIAnalysis.find(filter)
    .select('type targetCareer result provider model createdAt')
    .sort({ createdAt: -1 })
    .limit(50)
    .lean()
  res.json({ data: analyses })
}
