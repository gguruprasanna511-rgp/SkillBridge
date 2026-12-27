import { randomUUID } from 'node:crypto'
import Certificate from '../models/Certificate.js'
import Project from '../models/Project.js'
import AppError from '../utils/AppError.js'

export async function listCertificates(req, res) {
  const certificates = await Certificate.find({ student: req.auth.studentId }).sort({ issuedAt: -1 })
  res.json({ data: certificates })
}

export async function issueCertificate(req, res) {
  const project = await Project.findOne({ _id: req.body.projectId, student: req.auth.studentId })
  if (!project) throw new AppError(404, 'Project was not found.', 'PROJECT_NOT_FOUND')
  if (project.status !== 'evaluated' || project.evaluation.score < 70) {
    throw new AppError(409, 'A certificate requires an evaluated project score of at least 70.', 'CERTIFICATE_NOT_ELIGIBLE')
  }
  const existing = await Certificate.findOne({ student: req.auth.studentId, project: project.id })
  if (existing) return res.json({ data: existing })
  const certificate = await Certificate.create({
    student: req.auth.studentId,
    project: project.id,
    title: `Project completion: ${project.title}`,
    skills: project.skills,
    verificationCode: randomUUID(),
  })
  res.status(201).json({ data: certificate })
}

export async function verifyCertificate(req, res) {
  const certificate = await Certificate.findOne({ verificationCode: req.params.code })
    .populate('student', 'name')
    .populate('project', 'title')
  if (!certificate) throw new AppError(404, 'Certificate could not be verified.', 'CERTIFICATE_NOT_FOUND')
  res.json({
    data: {
      valid: certificate.revokedAt === null,
      title: certificate.title,
      studentName: certificate.student.name,
      projectTitle: certificate.project.title,
      skills: certificate.skills,
      issuedAt: certificate.issuedAt,
      verificationCode: certificate.verificationCode,
      revokedAt: certificate.revokedAt,
    },
  })
}

export async function deleteCertificate(req, res) {
  const certificate = await Certificate.findOneAndDelete({
    _id: req.params.certificateId,
    student: req.auth.studentId,
  })
  if (!certificate) throw new AppError(404, 'Certificate was not found.', 'CERTIFICATE_NOT_FOUND')
  res.status(204).end()
}

export async function revokeCertificate(req, res) {
  const certificate = await Certificate.findByIdAndUpdate(
    req.params.certificateId,
    { $set: { revokedAt: new Date() } },
    { new: true, runValidators: true },
  )
  if (!certificate) throw new AppError(404, 'Certificate was not found.', 'CERTIFICATE_NOT_FOUND')
  res.json({ data: certificate })
}
