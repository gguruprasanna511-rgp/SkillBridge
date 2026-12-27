import AppError from '../utils/AppError.js'

export function notFound(req, res, next) {
  next(new AppError(404, 'The requested API endpoint was not found.', 'NOT_FOUND'))
}

export function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || 500
  let code = error.code || 'INTERNAL_SERVER_ERROR'
  let message = error.message || 'An unexpected server error occurred.'
  let details = error.details

  if (error.name === 'ValidationError') {
    statusCode = 400
    code = 'VALIDATION_ERROR'
    message = 'The submitted data is invalid.'
    details = Object.values(error.errors).map(({ path, message: errorMessage }) => ({ field: path, message: errorMessage }))
  } else if (error.code === 11000) {
    statusCode = 409
    code = 'DUPLICATE_RESOURCE'
    message = 'A record with the supplied unique value already exists.'
  } else if (error.name === 'CastError') {
    statusCode = 400
    code = 'INVALID_IDENTIFIER'
    message = 'A supplied identifier is invalid.'
  } else if (error.type === 'entity.parse.failed') {
    statusCode = 400
    code = 'INVALID_JSON'
    message = 'Request body must contain valid JSON.'
  } else if (error.type === 'entity.too.large') {
    statusCode = 413
    code = 'PAYLOAD_TOO_LARGE'
    message = 'Request body exceeds the 1 MB limit.'
  }

  const isAiError = error instanceof AppError && /^AI_/.test(error.code)
  if (statusCode >= 500 && !isAiError) {
    const isDatabaseError = /^(Mongo|Mongoose)/.test(error.name || '')
    if (isDatabaseError) {
      console.error('Database operation failed:', { name: error.name, code: error.code })
    } else {
      console.error('Unhandled API error:', error.name || 'Error')
    }
    message = 'An unexpected server error occurred.'
    details = undefined
  }

  res.status(statusCode).json({
    error: { code, message, ...(details ? { details } : {}) },
  })
}
