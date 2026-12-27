import jwt from 'jsonwebtoken'

export function createAccessToken(studentId, secret, expiresIn) {
  return jwt.sign({ sub: studentId.toString(), typ: 'access' }, secret, { expiresIn, algorithm: 'HS256' })
}
