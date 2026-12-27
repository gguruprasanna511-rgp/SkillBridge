import { Router } from 'express'
import { body } from 'express-validator'
import { rateLimit } from 'express-rate-limit'
import { createContactMessage } from '../controllers/contactController.js'
import asyncHandler from '../utils/asyncHandler.js'
import { validateRequest } from '../utils/validation.js'

const router = Router()
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
})

router.post('/', contactLimiter, [
  body('name').trim().isLength({ min: 2, max: 100 }),
  body('email').trim().isEmail().normalizeEmail(),
  body('topic').isIn(['Product question', 'Account support', 'Accessibility', 'Feedback']),
  body('message').trim().isLength({ min: 10, max: 5000 }),
  validateRequest,
], asyncHandler(createContactMessage))

export default router
