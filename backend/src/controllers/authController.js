import bcrypt from 'bcrypt'
import User from '../models/User.js'
import AppError from '../utils/AppError.js'
import { createAccessToken } from '../utils/jwt.js'

const SALT_ROUNDS = 12

export async function register(req, res) {
  const { name, email, password } = req.body
  const existing = await User.exists({ email: email.toLowerCase() })
  if (existing) throw new AppError(409, 'An account with this email already exists.', 'EMAIL_IN_USE')

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)
  const user = await User.create({ name, email, passwordHash })
  const token = createAccessToken(user.id, req.app.locals.config.jwtSecret, req.app.locals.config.jwtExpiresIn)
  res.status(201).json({ data: { student: user, token, tokenType: 'Bearer' } })
}

export async function login(req, res) {
  const { email, password } = req.body
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash')
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError(401, 'Email or password is incorrect.', 'INVALID_CREDENTIALS')
  }

  const token = createAccessToken(user.id, req.app.locals.config.jwtSecret, req.app.locals.config.jwtExpiresIn)
  res.json({ data: { student: user, token, tokenType: 'Bearer' } })
}

export async function getCurrentStudent(req, res) {
  const user = await User.findById(req.auth.studentId)
  if (!user) throw new AppError(404, 'Student account was not found.', 'STUDENT_NOT_FOUND')
  res.json({ data: user })
}
