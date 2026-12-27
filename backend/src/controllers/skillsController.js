import Student from '../models/Student.js'
import Skill from '../models/Skill.js'
import AppError from '../utils/AppError.js'

export async function listSkills(req, res) {
  const [student, savedSkills] = await Promise.all([
    Student.findById(req.auth.studentId).select('skills'),
    Skill.find({ user: req.auth.studentId }).sort({ name: 1 }),
  ])
  if (!student) throw new AppError(404, 'Student account was not found.', 'STUDENT_NOT_FOUND')
  const savedNames = new Set(savedSkills.map((skill) => skill.name.toLowerCase()))
  res.json({ data: [...savedSkills, ...student.skills.filter((skill) => !savedNames.has(skill.name.toLowerCase()))] })
}

export async function addSkill(req, res) {
  const student = await Student.findById(req.auth.studentId)
  if (!student) throw new AppError(404, 'Student account was not found.', 'STUDENT_NOT_FOUND')
  if (student.skills.some((skill) => skill.name.toLowerCase() === req.body.name.toLowerCase())) {
    throw new AppError(409, 'This skill is already in your profile.', 'SKILL_ALREADY_EXISTS')
  }
  const skill = await Skill.create({
    user: req.auth.studentId,
    name: req.body.name,
    category: req.body.category,
    level: req.body.level,
    evidence: req.body.evidence,
  })
  res.status(201).json({ data: skill })
}

export async function updateSkill(req, res) {
  const skill = await Skill.findOne({ _id: req.params.skillId, user: req.auth.studentId })
  if (skill) {
    if (req.body.name && await Skill.exists({ user: req.auth.studentId, _id: { $ne: skill.id }, name: req.body.name })) {
      throw new AppError(409, 'This skill is already in your profile.', 'SKILL_ALREADY_EXISTS')
    }
    for (const field of ['name', 'category', 'level', 'evidence']) {
      if (req.body[field] !== undefined) skill[field] = req.body[field]
    }
    await skill.save()
    return res.json({ data: skill })
  }

  const student = await Student.findById(req.auth.studentId)
  if (!student) throw new AppError(404, 'Student account was not found.', 'STUDENT_NOT_FOUND')
  const embeddedSkill = student.skills.id(req.params.skillId)
  if (!embeddedSkill) throw new AppError(404, 'Skill was not found.', 'SKILL_NOT_FOUND')
  if (req.body.name && (await Skill.exists({ user: req.auth.studentId, name: req.body.name }) ||
      student.skills.some((item) => item.id !== embeddedSkill.id && item.name.toLowerCase() === req.body.name.toLowerCase()))) {
    throw new AppError(409, 'This skill is already in your profile.', 'SKILL_ALREADY_EXISTS')
  }
  for (const field of ['name', 'category', 'level', 'evidence']) {
    if (req.body[field] !== undefined) embeddedSkill[field] = req.body[field]
  }
  await student.save()
  res.json({ data: embeddedSkill })
}

export async function deleteSkill(req, res) {
  const skill = await Skill.findOneAndDelete({ _id: req.params.skillId, user: req.auth.studentId })
  if (skill) return res.status(204).end()

  const student = await Student.findById(req.auth.studentId)
  if (!student) throw new AppError(404, 'Student account was not found.', 'STUDENT_NOT_FOUND')
  const embeddedSkill = student.skills.id(req.params.skillId)
  if (!embeddedSkill) throw new AppError(404, 'Skill was not found.', 'SKILL_NOT_FOUND')
  embeddedSkill.deleteOne()
  await student.save()
  res.status(204).end()
}
