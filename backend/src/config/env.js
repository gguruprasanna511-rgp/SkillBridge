import dotenv from 'dotenv'
import { fileURLToPath } from 'node:url'

const envPath = fileURLToPath(new URL('../../.env', import.meta.url))
const dotenvResult = dotenv.config({ path: envPath })
if (dotenvResult.error && dotenvResult.error.code !== 'ENOENT') {
  throw new Error('Unable to load the backend/.env configuration file.')
}

function required(name) {
  const value = process.env[name]?.trim()
  if (!value) throw new Error(`Missing required environment variable: ${name}`)
  return value
}

export function getConfig() {
  const nodeEnv = process.env.NODE_ENV || 'development'
  const port = Number(process.env.PORT || 4000)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.')
  }

  const jwtSecret = required('JWT_SECRET')
  if (jwtSecret.startsWith('replace-this-with-')) {
    throw new Error('Replace the JWT_SECRET placeholder with a random secret before starting the API.')
  }
  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters.')
  }
  const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '1d'
  if (!/^[1-9]\d*[smhd]$/i.test(jwtExpiresIn)) {
    throw new Error('JWT_EXPIRES_IN must be a positive duration such as 15m, 12h, or 1d.')
  }

  const corsOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  const aiApiBaseUrl = process.env.AI_API_BASE_URL?.trim() || 'https://api.openai.com/v1'
  let aiUrl
  try {
    aiUrl = new URL(aiApiBaseUrl)
  } catch {
    throw new Error('AI_API_BASE_URL must be a valid HTTPS URL.')
  }
  const localHttpAllowed = nodeEnv !== 'production' && aiUrl.protocol === 'http:' &&
    ['localhost', '127.0.0.1', '::1'].includes(aiUrl.hostname)
  if ((aiUrl.protocol !== 'https:' && !localHttpAllowed) || aiUrl.username || aiUrl.password || aiUrl.search || aiUrl.hash) {
    throw new Error('AI_API_BASE_URL must use HTTPS and must not contain credentials, query parameters, or fragments.')
  }
  const aiTimeoutMs = Number(process.env.AI_REQUEST_TIMEOUT_MS || 20000)
  if (!Number.isInteger(aiTimeoutMs) || aiTimeoutMs < 1000 || aiTimeoutMs > 60000) {
    throw new Error('AI_REQUEST_TIMEOUT_MS must be between 1000 and 60000.')
  }

  return {
    nodeEnv,
    port,
    mongoUri: required('MONGODB_URI'),
    jwtSecret,
    jwtExpiresIn,
    corsOrigins,
    aiApiKey: process.env.AI_API_KEY?.trim() || '',
    aiApiBaseUrl,
    aiModel: process.env.AI_MODEL?.trim() || 'gpt-4o-mini',
    aiTimeoutMs,
  }
}
