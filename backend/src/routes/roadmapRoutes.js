import { Router } from 'express'
import { body, param } from 'express-validator'
import authenticate from '../middleware/authenticate.js'
import {
  completeRoadmapItem, createRoadmap, listRoadmaps, updateRoadmap, updateRoadmapItemStatus,
} from '../controllers/roadmapController.js'
import asyncHandler from '../utils/asyncHandler.js'
import { validateRequest } from '../utils/validation.js'

const router = Router()
router.use(authenticate)
router.get('/', asyncHandler(listRoadmaps))
router.post('/', [
  body('title').trim().isLength({ min: 1, max: 160 }),
  body('targetCareer').trim().isLength({ min: 1, max: 120 }),
  body('items').optional().isArray({ max: 100 }),
  body('items.*.title').trim().isLength({ min: 1, max: 160 }),
  body('items.*.description').optional().trim().isLength({ max: 1000 }),
  body('items.*.skill').optional().trim().isLength({ max: 80 }),
  body('items.*.estimatedHours').optional().isFloat({ min: 0, max: 1000 }),
  validateRequest,
], asyncHandler(createRoadmap))
router.put('/:roadmapId', [
  param('roadmapId').isMongoId(),
  body('title').optional().trim().isLength({ min: 1, max: 160 }),
  body('targetCareer').optional().trim().isLength({ min: 1, max: 120 }),
  body().custom((value) => value.title !== undefined || value.targetCareer !== undefined).withMessage('Provide a roadmap title or target career.'),
  validateRequest,
], asyncHandler(updateRoadmap))
router.post('/:roadmapId/items/:itemId/complete', [
  param('roadmapId').isMongoId(),
  param('itemId').isMongoId(),
  validateRequest,
], asyncHandler(completeRoadmapItem))
router.patch('/:roadmapId/items/:itemId', [
  param('roadmapId').isMongoId(),
  param('itemId').isMongoId(),
  body('status').isIn(['planned', 'in_progress']),
  validateRequest,
], asyncHandler(updateRoadmapItemStatus))

export default router
