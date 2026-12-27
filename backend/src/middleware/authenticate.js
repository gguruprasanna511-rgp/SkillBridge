import jwt from 'jsonwebtoken'
import AppError from '../utils/AppError.js'

export default function authenticate(req, res, next) {
  const authorization = req.get('authorization') || ''
  const match = authorization.match(/^Bearer\s+([^\s]+)$/i)
  if (!match) {
    return next(new AppError(401, 'A bearer access token is required.', 'AUTHENTICATION_REQUIRED'))
  }

  try {
    const payload = jwt.verify(match[1], req.app.locals.config.jwtSecret, { algorithms: ['HS256'] })
    if (payload.typ !== 'access' || typeof payload.sub !== 'string') {
      return next(new AppError(401, 'The access token is invalid.', 'INVALID_TOKEN'))
    }
    req.auth = { studentId: payload.sub }
    return next()
  } catch {
    return next(new AppError(401, 'The access token is invalid or expired.', 'INVALID_TOKEN'))
  }
}
