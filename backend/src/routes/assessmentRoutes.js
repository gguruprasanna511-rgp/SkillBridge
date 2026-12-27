import { Router } from 'express'
import { body, param } from 'express-validator'
import authenticate from '../middleware/authenticate.js'
import {
  createAssessment, deleteAssessment, deleteAssessmentResult, getAssessment,
  getAssessmentResult, listAssessmentResults, listAssessments, submitAssessment,
  updateAssessment,
} from '../controllers/assessmentController.js'
import asyncHandler from '../utils/asyncHandler.js'
import { validateRequest } from '../utils/validation.js'

const router = Router()
router.use(authenticate)
router.get('/', asyncHandler(listAssessments))
router.get('/results', asyncHandler(listAssessmentResults))
router.get('/results/:resultId', [param('resultId').isMongoId(), validateRequest], asyncHandler(getAssessmentResult))
router.delete('/results/:resultId', [param('resultId').isMongoId(), validateRequest], asyncHandler(deleteAssessmentResult))
router.get('/:assessmentId', [param('assessmentId').isMongoId(), validateRequest], asyncHandler(getAssessment))
router.delete('/:assessmentId', [param('assessmentId').isMongoId(), validateRequest], asyncHandler(deleteAssessment))
router.patch('/:assessmentId', [
  param('assessmentId').isMongoId(),
  body('title').optional().trim().isLength({ min: 1, max: 160 }),
  body('description').optional().trim().isLength({ max: 1000 }),
  body('questions').optional().isArray({ min: 1, max: 50 }),
  body('questions.*.prompt').optional().trim().isLength({ min: 1, max: 1000 }),
  body('questions.*.options').optional().isArray({ min: 2, max: 8 }),
  body('questions.*.options.*').optional().isString().trim().isLength({ min: 1, max: 300 }),
  body('questions.*.correctOption').optional().isInt({ min: 0 }).toInt(),
  body('questions.*.skillName').optional().trim().isLength({ max: 80 }),
  body().custom((value) => ['title', 'description', 'questions'].some((field) => value[field] !== undefined)),
  validateRequest,
], asyncHandler(updateAssessment))
router.post('/', [
  body('title').trim().isLength({ min: 1, max: 160 }),
  body('description').optional().trim().isLength({ max: 1000 }),
  body('questions').isArray({ min: 1, max: 50 }),
  body('questions.*.prompt').trim().isLength({ min: 1, max: 1000 }),
  body('questions.*.options').isArray({ min: 2, max: 8 }),
  body('questions.*.options.*').isString().trim().isLength({ min: 1, max: 300 }),
  body('questions.*.correctOption').isInt({ min: 0 }).toInt(),
  body('questions.*.skillName').optional().trim().isLength({ max: 80 }),
  validateRequest,
], asyncHandler(createAssessment))
router.post('/:assessmentId/submit', [
  param('assessmentId').isMongoId(),
  body('answers').isArray({ min: 1, max: 50 }),
  body('answers.*.questionId').isMongoId(),
  body('answers.*.selectedOption').isInt({ min: 0, max: 7 }).toInt(),
  validateRequest,
], asyncHandler(submitAssessment))

export default router
