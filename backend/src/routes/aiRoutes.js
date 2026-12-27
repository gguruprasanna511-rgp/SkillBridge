import { Router } from 'express'
import { body, query } from 'express-validator'
import { rateLimit } from 'express-rate-limit'
import authenticate from '../middleware/authenticate.js'
import {
  createCareerRecommendations,
  createPersonalizedRoadmap,
  createProjectEvaluation,
  createProjectRecommendations,
  createReadinessReport,
  createResourceRecommendations,
  createSkillGapReport,
  listAiAnalysisHistory,
} from '../controllers/aiController.js'
import asyncHandler from '../utils/asyncHandler.js'
import { validateRequest } from '../utils/validation.js'

const router = Router()
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
})

router.use(authenticate, aiLimiter)

const generationValidation = [
  body('consent').custom((value) => value === true)
    .withMessage('Confirm consent to send the minimized career-development context to the AI provider.'),
  body('targetCareer').optional().trim().isLength({ min: 1, max: 120 }),
  validateRequest,
]

router.get('/history', [
  query('type').optional().isIn([
    'skill_gap',
    'career_recommendation',
    'learning_roadmap',
    'resource_recommendation',
    'project_recommendation',
    'project_evaluation',
    'readiness_report',
  ]),
  validateRequest,
], asyncHandler(listAiAnalysisHistory))
router.post('/skill-gap', generationValidation, asyncHandler(createSkillGapReport))
router.post('/career-recommendations', generationValidation, asyncHandler(createCareerRecommendations))
router.post('/learning-roadmap', generationValidation, asyncHandler(createPersonalizedRoadmap))
router.post('/resource-recommendations', generationValidation, asyncHandler(createResourceRecommendations))
router.post('/project-recommendations', generationValidation, asyncHandler(createProjectRecommendations))
router.post('/project-evaluation', [
  ...generationValidation.slice(0, 2),
  body('projectId').isMongoId(),
  body('evidenceSummary').trim().isLength({ min: 20, max: 2500 }),
  validateRequest,
], asyncHandler(createProjectEvaluation))
router.post('/readiness-report', generationValidation, asyncHandler(createReadinessReport))

export default router
