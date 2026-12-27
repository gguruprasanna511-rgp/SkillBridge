import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { body } from 'express-validator'
import asyncHandler from '../utils/asyncHandler.js'
import { validateRequest } from '../utils/validation.js'
import { getCurrentStudent, login, register } from '../controllers/authController.js'
import authenticate from '../middleware/authenticate.js'

const router = Router()
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many authentication attempts. Try again later.' } },
})

const emailRule = body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail()
const passwordRule = body('password')
  .isString()
  .isLength({ min: 8, max: 72 })
  .withMessage('Password must be 8–72 characters.')
  .bail()
  .custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
  .withMessage('Password must be at most 72 bytes when encoded as UTF-8.')

router.post('/register', authLimiter, [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters.'),
  emailRule,
  passwordRule,
  validateRequest,
], asyncHandler(register))

router.post('/login', authLimiter, [emailRule, passwordRule, validateRequest], asyncHandler(login))
router.get('/me', authenticate, asyncHandler(getCurrentStudent))

export default router
