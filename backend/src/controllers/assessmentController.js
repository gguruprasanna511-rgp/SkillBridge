import Assessment from '../models/Assessment.js'
import AssessmentResult from '../models/AssessmentResult.js'
import AppError from '../utils/AppError.js'
import pickFields from '../utils/pickFields.js'

function publicAssessment(assessment) {
  const item = assessment.toObject()
  item.questions = item.questions.map(({ correctOption, ...question }) => question)
  delete item.answers
  return item
}

export async function listAssessments(req, res) {
  const assessments = await Assessment.find({ student: req.auth.studentId }).sort({ createdAt: -1 })
  res.json({ data: assessments.map(publicAssessment) })
}

export async function getAssessment(req, res) {
  const assessment = await Assessment.findOne({ _id: req.params.assessmentId, student: req.auth.studentId })
  if (!assessment) throw new AppError(404, 'Assessment was not found.', 'ASSESSMENT_NOT_FOUND')
  res.json({ data: publicAssessment(assessment) })
}

export async function createAssessment(req, res) {
  for (const question of req.body.questions) {
    if (question.options.length < 2 || question.options.length > 8 || question.correctOption >= question.options.length) {
      throw new AppError(400, 'Each question needs 2–8 options and a valid correctOption index.', 'INVALID_QUESTION')
    }
  }
  const assessment = await Assessment.create({
    title: req.body.title,
    description: req.body.description,
    questions: req.body.questions,
    student: req.auth.studentId,
  })
  res.status(201).json({ data: publicAssessment(assessment) })
}

export async function updateAssessment(req, res) {
  const assessment = await Assessment.findOne({
    _id: req.params.assessmentId,
    student: req.auth.studentId,
    status: 'open',
  })
  if (!assessment) throw new AppError(404, 'Open assessment was not found.', 'ASSESSMENT_NOT_FOUND')
  const updates = pickFields(req.body, ['title', 'description', 'questions'])
  if (updates.questions) {
    for (const question of updates.questions) {
      if (!question.prompt?.trim() ||
          !Array.isArray(question.options) ||
          question.options.length < 2 ||
          question.options.length > 8 ||
          question.options.some((option) => typeof option !== 'string' || !option.trim()) ||
          !Number.isInteger(question.correctOption) ||
          question.correctOption < 0 ||
          question.correctOption >= question.options.length) {
        throw new AppError(400, 'Each question needs 2–8 options and a valid correctOption index.', 'INVALID_QUESTION')
      }
    }
  }
  Object.assign(assessment, updates)
  await assessment.save()
  res.json({ data: publicAssessment(assessment) })
}

export async function submitAssessment(req, res) {
  const assessment = await Assessment.findOne({ _id: req.params.assessmentId, student: req.auth.studentId })
  if (!assessment) throw new AppError(404, 'Assessment was not found.', 'ASSESSMENT_NOT_FOUND')
  if (assessment.status === 'completed') throw new AppError(409, 'This assessment has already been submitted.', 'ASSESSMENT_ALREADY_COMPLETED')

  const answers = req.body.answers
  const questionIds = new Set(assessment.questions.map((question) => question.id))
  const submittedIds = new Set(answers.map((answer) => answer.questionId))
  if (submittedIds.size !== answers.length || answers.length !== assessment.questions.length) {
    throw new AppError(400, 'Submit exactly one answer for every assessment question.', 'INCOMPLETE_ANSWERS')
  }

  let correct = 0
  for (const answer of answers) {
    const question = assessment.questions.id(answer.questionId)
    if (!question || !questionIds.has(answer.questionId)) {
      throw new AppError(400, 'An answer references a question outside this assessment.', 'INVALID_ANSWER')
    }
    if (answer.selectedOption >= question.options.length) {
      throw new AppError(400, 'A selected option is out of range.', 'INVALID_ANSWER')
    }
    if (answer.selectedOption === question.correctOption) correct += 1
  }

  assessment.answers = answers
  assessment.score = Math.round((correct / assessment.questions.length) * 100)
  assessment.status = 'completed'
  assessment.completedAt = new Date()
  await assessment.save()
  await AssessmentResult.findOneAndUpdate(
    { user: req.auth.studentId, assessment: assessment.id },
    {
      $set: {
        answers: answers.map((answer) => ({
          ...answer,
          correct: answer.selectedOption === assessment.questions.id(answer.questionId).correctOption,
        })),
        score: assessment.score,
        questionCount: assessment.questions.length,
        completedAt: assessment.completedAt,
      },
      $setOnInsert: { user: req.auth.studentId, assessment: assessment.id },
    },
    { upsert: true, new: true, runValidators: true },
  )
  res.json({ data: { id: assessment.id, score: assessment.score, questionCount: assessment.questions.length, status: assessment.status, completedAt: assessment.completedAt } })
}

export async function listAssessmentResults(req, res) {
  const results = await AssessmentResult.find({ user: req.auth.studentId }).sort({ completedAt: -1 })
  res.json({ data: results })
}

export async function getAssessmentResult(req, res) {
  const result = await AssessmentResult.findOne({ _id: req.params.resultId, user: req.auth.studentId })
  if (!result) throw new AppError(404, 'Assessment result was not found.', 'ASSESSMENT_RESULT_NOT_FOUND')
  res.json({ data: result })
}

export async function deleteAssessment(req, res) {
  const assessment = await Assessment.findOneAndDelete({
    _id: req.params.assessmentId,
    student: req.auth.studentId,
    status: 'open',
  })
  if (!assessment) throw new AppError(404, 'Open assessment was not found.', 'ASSESSMENT_NOT_FOUND')
  res.status(204).end()
}

export async function deleteAssessmentResult(req, res) {
  const result = await AssessmentResult.findOneAndDelete({ _id: req.params.resultId, user: req.auth.studentId })
  if (!result) throw new AppError(404, 'Assessment result was not found.', 'ASSESSMENT_RESULT_NOT_FOUND')
  await Assessment.updateOne({ _id: result.assessment, student: req.auth.studentId }, { $set: { status: 'open', score: null, completedAt: null }, $unset: { answers: 1 } })
  res.status(204).end()
}
