import { Router } from 'express'
import { body, param, query } from 'express-validator'
import authenticate from '../middleware/authenticate.js'
import {
  createProject, deleteProject, deleteSubmission, evaluateProject, listProjects,
  listRecommendations, listSubmissions, submitProject, updateProject,
} from '../controllers/projectController.js'
import asyncHandler from '../utils/asyncHandler.js'
import { validateRequest } from '../utils/validation.js'

const router = Router()
router.use(authenticate)
router.get('/recommendations', [
  query('skill').optional().trim().isLength({ max: 80 }),
  query('difficulty').optional().isIn(['Beginner', 'Intermediate', 'Advanced']),
  validateRequest,
], listRecommendations)
router.get('/', asyncHandler(listProjects))
router.patch('/:projectId', [
  param('projectId').isMongoId(),
  body('title').optional().trim().isLength({ min: 1, max: 160 }),
  body('description').optional().trim().isLength({ min: 1, max: 3000 }),
  body('skills').optional().isArray({ max: 30 }),
  body('skills.*').optional().isString().trim().isLength({ max: 80 }),
  body('difficulty').optional().isIn(['Beginner', 'Intermediate', 'Advanced']),
  body('estimatedHours').optional().isFloat({ min: 0, max: 1000 }),
  body().custom((value) => Object.keys(value).some((key) => ['title', 'description', 'skills', 'difficulty', 'estimatedHours'].includes(key))),
  validateRequest,
], asyncHandler(updateProject))
router.delete('/:projectId', [param('projectId').isMongoId(), validateRequest], asyncHandler(deleteProject))
router.get('/:projectId/submissions', [param('projectId').isMongoId(), validateRequest], asyncHandler(listSubmissions))
router.delete('/:projectId/submissions/:submissionId', [
  param('projectId').isMongoId(),
  param('submissionId').isMongoId(),
  validateRequest,
], asyncHandler(deleteSubmission))
router.post('/', [
  body('recommendationId').optional().isString().isLength({ max: 100 }),
  body('title').if((value, { req }) => !req.body.recommendationId).trim().isLength({ min: 1, max: 160 }),
  body('description').if((value, { req }) => !req.body.recommendationId).trim().isLength({ min: 1, max: 3000 }),
  body('skills').optional().isArray({ max: 30 }),
  body('skills.*').optional().isString().trim().isLength({ max: 80 }),
  body('difficulty').optional().isIn(['Beginner', 'Intermediate', 'Advanced']),
  body('estimatedHours').optional().isFloat({ min: 0, max: 1000 }),
  validateRequest,
], asyncHandler(createProject))
router.post('/:projectId/submit', [
  param('projectId').isMongoId(),
  body('url').optional({ checkFalsy: true }).isURL({ protocols: ['http', 'https'], require_protocol: true }).isLength({ max: 2048 }),
  body('description').optional().trim().isLength({ max: 5000 }),
  body().custom((value) => Boolean(value.url || value.description?.trim())).withMessage('Add a project URL or a written description.'),
  validateRequest,
], asyncHandler(submitProject))
router.post('/:projectId/evaluate', [param('projectId').isMongoId(), validateRequest], asyncHandler(evaluateProject))

export default router
