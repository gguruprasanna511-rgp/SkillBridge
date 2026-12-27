import { Router } from 'express'
import { param, query } from 'express-validator'
import authenticate from '../middleware/authenticate.js'
import {
  createSkillGapAnalysis, deleteSkillGapAnalysis, getSkillGap, listSkillGapAnalyses,
} from '../controllers/skillGapController.js'
import asyncHandler from '../utils/asyncHandler.js'
import { validateRequest } from '../utils/validation.js'

const router = Router()
router.use(authenticate)
router.get('/', [query('career').optional().trim().isLength({ min: 1, max: 120 }), validateRequest], asyncHandler(getSkillGap))
router.get('/history', asyncHandler(listSkillGapAnalyses))
router.post('/', [query('career').optional().trim().isLength({ min: 1, max: 120 }), validateRequest], asyncHandler(createSkillGapAnalysis))
router.delete('/:analysisId', [param('analysisId').isMongoId(), validateRequest], asyncHandler(deleteSkillGapAnalysis))
export default router
