import { Router } from 'express'
import { body } from 'express-validator'
import authenticate from '../middleware/authenticate.js'
import { getProfile, updateProfile } from '../controllers/profileController.js'
import asyncHandler from '../utils/asyncHandler.js'
import { validateRequest } from '../utils/validation.js'

const router = Router()
router.use(authenticate)

router.get('/', asyncHandler(getProfile))
router.put('/', [
  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('profile').optional().isObject(),
  body('profile.headline').optional().trim().isLength({ max: 160 }),
  body('profile.phone').optional().trim().isLength({ max: 40 }),
  body('profile.location').optional().trim().isLength({ max: 120 }),
  body('profile.bio').optional().trim().isLength({ max: 2000 }),
  body('profile.targetCareer').optional().trim().isLength({ max: 120 }),
  body('profile.experienceYears').optional().isInt({ min: 0, max: 50 }).toInt(),
  body('profile.careerInterests').optional().isArray({ max: 20 }),
  body('profile.careerInterests.*').optional().isString().trim().isLength({ max: 120 }),
  body('profile.education').optional().isArray({ max: 20 }),
  body('profile.education.*.institution').isString().trim().isLength({ min: 1, max: 160 }),
  body('profile.education.*.degree').optional().isString().trim().isLength({ max: 120 }),
  body('profile.education.*.fieldOfStudy').optional().isString().trim().isLength({ max: 120 }),
  body('profile.education.*.startYear').optional().isInt({ min: 1900, max: 2200 }),
  body('profile.education.*.endYear').optional().isInt({ min: 1900, max: 2200 }),
  body('profile.portfolioUrl').optional({ checkFalsy: true }).isURL({ protocols: ['http', 'https'], require_protocol: true }).isLength({ max: 2048 }),
  body().custom((value) => value.name !== undefined || (value.profile && Object.keys(value.profile).length > 0))
    .withMessage('Provide a name or at least one profile field to update.'),
  validateRequest,
], asyncHandler(updateProfile))

export default router
