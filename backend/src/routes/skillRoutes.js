import { Router } from 'express'
import { body, param } from 'express-validator'
import authenticate from '../middleware/authenticate.js'
import { addSkill, deleteSkill, listSkills, updateSkill } from '../controllers/skillsController.js'
import asyncHandler from '../utils/asyncHandler.js'
import { validateRequest } from '../utils/validation.js'

const router = Router()
router.use(authenticate)
const skillFields = [
  body('name').optional().trim().isLength({ min: 1, max: 80 }),
  body('category').optional().trim().isLength({ max: 80 }),
  body('level').optional().isIn(['Beginner', 'Intermediate', 'Advanced', 'Expert']),
  body('evidence').optional().trim().isLength({ max: 1000 }),
]

router.get('/', asyncHandler(listSkills))
router.post('/', [
  body('name').trim().isLength({ min: 1, max: 80 }).withMessage('Skill name is required and must be 80 characters or fewer.'),
  body('category').optional().trim().isLength({ max: 80 }),
  body('level').optional().isIn(['Beginner', 'Intermediate', 'Advanced', 'Expert']),
  body('evidence').optional().trim().isLength({ max: 1000 }),
  validateRequest,
], asyncHandler(addSkill))
router.patch('/:skillId', [
  param('skillId').isMongoId(),
  ...skillFields,
  body().custom((value) => ['name', 'category', 'level', 'evidence'].some((key) => value[key] !== undefined)).withMessage('Provide at least one editable skill field.'),
  validateRequest,
], asyncHandler(updateSkill))
router.delete('/:skillId', [param('skillId').isMongoId(), validateRequest], asyncHandler(deleteSkill))

export default router
