import { Router } from 'express'
import { body, param } from 'express-validator'
import authenticate from '../middleware/authenticate.js'
import requireAdmin from '../middleware/requireAdmin.js'
import {
  deleteCertificate, issueCertificate, listCertificates, revokeCertificate, verifyCertificate,
} from '../controllers/certificateController.js'
import asyncHandler from '../utils/asyncHandler.js'
import { validateRequest } from '../utils/validation.js'

const router = Router()
router.get('/verify/:code', [param('code').isUUID(), validateRequest], asyncHandler(verifyCertificate))
router.use(authenticate)
router.get('/', asyncHandler(listCertificates))
router.post('/', [body('projectId').isMongoId(), validateRequest], asyncHandler(issueCertificate))
router.delete('/:certificateId', [
  param('certificateId').isMongoId(),
  validateRequest,
], asyncHandler(deleteCertificate))
router.patch('/:certificateId/revoke', authenticate, requireAdmin, [
  param('certificateId').isMongoId(),
  validateRequest,
], asyncHandler(revokeCertificate))
export default router
