import { Router } from 'express'
import { body, param } from 'express-validator'
import authenticate from '../middleware/authenticate.js'
import {
  createCareerGoal, deleteCareerGoal, listCareerGoals, listCareerOptions, updateCareerGoal,
} from '../controllers/careerGoalController.js'
import asyncHandler from '../utils/asyncHandler.js'
import { validateRequest } from '../utils/validation.js'

const router = Router()
router.use(authenticate)
router.get('/options', listCareerOptions)
const fields = [
  body('title').optional().trim().isLength({ min: 1, max: 120 }),
  body('industry').optional().trim().isLength({ max: 120 }),
  body('targetLevel').optional().isIn(['Entry', 'Junior', 'Mid', 'Senior', 'Lead']),
  body('targetDate').optional({ nullable: true }).isISO8601().toDate(),
  body('notes').optional().trim().isLength({ max: 1000 }),
  body('status').optional().isIn(['active', 'paused', 'achieved']),
]
router.get('/', asyncHandler(listCareerGoals))
router.post('/', [
  body('title').trim().isLength({ min: 1, max: 120 }),
  ...fields.slice(1),
  validateRequest,
], asyncHandler(createCareerGoal))
router.patch('/:goalId', [
  param('goalId').isMongoId(),
  ...fields,
  body().custom((value) => Object.keys(value).some((key) => ['title', 'industry', 'targetLevel', 'targetDate', 'notes', 'status'].includes(key))),
  validateRequest,
], asyncHandler(updateCareerGoal))
router.delete('/:goalId', [param('goalId').isMongoId(), validateRequest], asyncHandler(deleteCareerGoal))

export default router
