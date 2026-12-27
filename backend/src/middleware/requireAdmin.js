import User from '../models/User.js'
import AppError from '../utils/AppError.js'
import asyncHandler from '../utils/asyncHandler.js'

export default asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.auth.studentId).select('+role')
  if (!user) throw new AppError(401, 'The authenticated account is no longer available.', 'INVALID_ACCOUNT')
  if (user.role !== 'admin') throw new AppError(403, 'Administrator access is required.', 'FORBIDDEN')
  next()
})
