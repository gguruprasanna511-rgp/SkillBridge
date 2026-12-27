import { Router } from 'express'
import authenticate from '../middleware/authenticate.js'
import { getProgress, listAchievements } from '../controllers/progressController.js'
import asyncHandler from '../utils/asyncHandler.js'

const router = Router()
router.use(authenticate)
router.get('/', asyncHandler(getProgress))
router.get('/achievements', asyncHandler(listAchievements))
export default router
