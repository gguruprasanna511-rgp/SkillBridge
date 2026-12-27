import { validationResult } from 'express-validator'
import AppError from './AppError.js'

export function validateRequest(req, res, next) {
  const result = validationResult(req)
  if (!result.isEmpty()) {
    const errors = result.array().map(({ path, msg }) => ({ field: path, message: msg }))
    return next(new AppError(400, 'Request validation failed.', 'VALIDATION_ERROR', errors))
  }
  return next()
}
