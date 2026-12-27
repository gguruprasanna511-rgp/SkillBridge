import Student from '../models/Student.js'
import Skill from '../models/Skill.js'
import SkillGapAnalysis from '../models/SkillGapAnalysis.js'
import AppError from '../utils/AppError.js'
import { careerCatalog, proficiencyValue } from '../utils/careerCatalog.js'

async function buildSkillGap(req) {
  const targetCareer = String(req.query.career || 'Frontend developer').trim()
  const requirements = careerCatalog[targetCareer.toLowerCase()]
  if (!requirements) {
    throw new AppError(400, `Unsupported career. Choose one of: ${Object.keys(careerCatalog).join(', ')}.`, 'UNSUPPORTED_CAREER')
  }
  const [student, normalizedSkills] = await Promise.all([
    Student.findById(req.auth.studentId).select('skills profile.targetCareer'),
    Skill.find({ user: req.auth.studentId }),
  ])
  if (!student) throw new AppError(404, 'Student account was not found.', 'STUDENT_NOT_FOUND')

  const skillMap = new Map(student.skills.map((skill) => [skill.name.toLowerCase(), skill]))
  for (const skill of normalizedSkills) skillMap.set(skill.name.toLowerCase(), skill)
  const skills = requirements.map((requirement) => {
    const current = skillMap.get(requirement.name.toLowerCase())
    const currentLevel = current?.level || 'Not assessed'
    const gap = Math.max(0, proficiencyValue(requirement.targetLevel) - proficiencyValue(current?.level))
    return {
      ...requirement,
      currentLevel,
      gap,
      status: !current ? 'missing' : gap ? 'developing' : 'matched',
    }
  })

  return {
    targetCareer,
    evaluatedAt: new Date(),
    skills,
    missingSkills: skills.filter((skill) => skill.status === 'missing'),
    recommendedSkills: skills.filter((skill) => skill.status !== 'matched').sort((a, b) => b.gap - a.gap),
    explanation: 'Skill levels are compared against a curated demo catalog and are directional, not a hiring prediction.',
  }
}

export async function getSkillGap(req, res) {
  res.json({ data: await buildSkillGap(req) })
}

export async function createSkillGapAnalysis(req, res) {
  const analysis = await buildSkillGap(req)
  const saved = await SkillGapAnalysis.create({
    user: req.auth.studentId,
    targetCareer: analysis.targetCareer,
    skills: analysis.skills.map(({ name, currentLevel, targetLevel, importance, status }) => ({
      skillName: name,
      currentLevel,
      targetLevel,
      importance,
      status,
    })),
    explanation: analysis.explanation,
    analyzedAt: analysis.evaluatedAt,
  })
  res.status(201).json({ data: saved })
}

export async function listSkillGapAnalyses(req, res) {
  const analyses = await SkillGapAnalysis.find({ user: req.auth.studentId }).sort({ analyzedAt: -1 })
  res.json({ data: analyses })
}

export async function deleteSkillGapAnalysis(req, res) {
  const analysis = await SkillGapAnalysis.findOneAndDelete({ _id: req.params.analysisId, user: req.auth.studentId })
  if (!analysis) throw new AppError(404, 'Skill gap analysis was not found.', 'SKILL_GAP_ANALYSIS_NOT_FOUND')
  res.status(204).end()
}
