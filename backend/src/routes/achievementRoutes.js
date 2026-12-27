import { Router } from 'express'
import { body, param } from 'express-validator'
import authenticate from '../middleware/authenticate.js'
import requireAdmin from '../middleware/requireAdmin.js'
import {
  createAchievement, deleteAchievement, listAchievements, updateAchievement,
} from '../controllers/achievementController.js'
import asyncHandler from '../utils/asyncHandler.js'
import { validateRequest } from '../utils/validation.js'

const router = Router()
router.use(authenticate)
router.get('/', asyncHandler(listAchievements))
router.post('/', requireAdmin, [
  body('studentId').isMongoId(),
  body('key').trim().isLength({ min: 1, max: 80 }),
  body('title').trim().isLength({ min: 1, max: 160 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('metadata').optional().isObject(),
  validateRequest,
], asyncHandler(createAchievement))
router.patch('/:achievementId', requireAdmin, [
  param('achievementId').isMongoId(),
  body('title').optional().trim().isLength({ min: 1, max: 160 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('metadata').optional().isObject(),
  body().custom((value) => ['title', 'description', 'metadata'].some((field) => value[field] !== undefined)),
  validateRequest,
], asyncHandler(updateAchievement))
router.delete('/:achievementId', requireAdmin, [
  param('achievementId').isMongoId(),
  validateRequest,
], asyncHandler(deleteAchievement))

export default router
