import { Router } from 'express'
import { body, param } from 'express-validator'
import authenticate from '../middleware/authenticate.js'
import {
  createProgressEntry, deleteProgressEntry, listProgressEntries, updateProgressEntry,
} from '../controllers/progressEntryController.js'
import asyncHandler from '../utils/asyncHandler.js'
import { validateRequest } from '../utils/validation.js'

const router = Router()
router.use(authenticate)
const fields = [
  body('activity').optional().trim().isLength({ min: 1, max: 160 }),
  body('minutesSpent').optional().isInt({ min: 0, max: 100000 }),
  body('completedAt').optional({ nullable: true }).isISO8601().toDate(),
  body('notes').optional().trim().isLength({ max: 1000 }),
  body('roadmap').optional({ nullable: true }).isMongoId(),
  body('roadmapItem').optional({ nullable: true }).isMongoId(),
  body('resource').optional({ nullable: true }).isMongoId(),
  body('project').optional({ nullable: true }).isMongoId(),
]
router.get('/', asyncHandler(listProgressEntries))
router.post('/', [
  body('activity').trim().isLength({ min: 1, max: 160 }),
  ...fields.slice(1),
  validateRequest,
], asyncHandler(createProgressEntry))
router.patch('/:entryId', [
  param('entryId').isMongoId(),
  ...fields,
  body().custom((value) => Object.keys(value).some((key) => ['activity', 'minutesSpent', 'completedAt', 'notes', 'roadmap', 'roadmapItem', 'resource', 'project'].includes(key))),
  validateRequest,
], asyncHandler(updateProgressEntry))
router.delete('/:entryId', [param('entryId').isMongoId(), validateRequest], asyncHandler(deleteProgressEntry))
export default router
