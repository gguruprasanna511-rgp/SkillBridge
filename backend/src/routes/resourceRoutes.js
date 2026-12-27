import { Router } from 'express'
import { body, param, query } from 'express-validator'
import authenticate from '../middleware/authenticate.js'
import requireAdmin from '../middleware/requireAdmin.js'
import { createResource, deleteResource, listResources, updateResource } from '../controllers/resourceController.js'
import asyncHandler from '../utils/asyncHandler.js'
import { validateRequest } from '../utils/validation.js'

const router = Router()
router.use(authenticate)
const resourceFields = [
  body('title').optional().trim().isLength({ min: 1, max: 200 }),
  body('description').optional().trim().isLength({ min: 1, max: 2000 }),
  body('provider').optional().trim().isLength({ max: 160 }),
  body('url').optional().isURL({ protocols: ['http', 'https'], require_protocol: true }).isLength({ max: 2048 }),
  body('skills').optional().isArray({ max: 30 }),
  body('skills.*').optional().isString().trim().isLength({ max: 80 }),
  body('format').optional().isIn(['article', 'course', 'video', 'workshop', 'documentation']),
  body('level').optional().isIn(['Beginner', 'Intermediate', 'Advanced']),
  body('estimatedMinutes').optional({ nullable: true }).isInt({ min: 1, max: 100000 }),
  body('active').optional().isBoolean().toBoolean(),
]
router.get('/', [
  query('skill').optional().trim().isLength({ max: 80 }),
  query('format').optional().isIn(['article', 'course', 'video', 'workshop', 'documentation']),
  validateRequest,
], asyncHandler(listResources))
router.post('/', authenticate, requireAdmin, [
  body('title').trim().isLength({ min: 1, max: 200 }),
  body('description').trim().isLength({ min: 1, max: 2000 }),
  body('url').isURL({ protocols: ['http', 'https'], require_protocol: true }),
  ...resourceFields.filter((_, index) => index !== 0 && index !== 1 && index !== 3),
  validateRequest,
], asyncHandler(createResource))
router.patch('/:resourceId', authenticate, requireAdmin, [
  param('resourceId').isMongoId(),
  ...resourceFields,
  body().custom((value) => Object.keys(value).some((key) => ['title', 'description', 'provider', 'url', 'skills', 'format', 'level', 'estimatedMinutes', 'active'].includes(key))),
  validateRequest,
], asyncHandler(updateResource))
router.delete('/:resourceId', authenticate, requireAdmin, [
  param('resourceId').isMongoId(),
  validateRequest,
], asyncHandler(deleteResource))

export default router
