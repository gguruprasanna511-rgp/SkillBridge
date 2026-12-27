import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import apiRoutes from './routes/index.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import { createAiClient } from './services/aiProvider.js'

export default function createApp(config, { aiClient } = {}) {
  const app = express()
  app.locals.config = config
  app.locals.aiClient = aiClient || createAiClient(config)
  const allowedOrigins = new Set(config.corsOrigins)

  app.disable('x-powered-by')
  app.use(helmet())
  app.use(cors({
    origin(origin, callback) {
      callback(null, !origin || allowedOrigins.has(origin))
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
    maxAge: 600,
  }))
  app.use(express.json({ limit: '1mb' }))
  app.use('/api/v1', apiRoutes)
  app.use('/api', notFound)
  app.use(notFound)
  app.use(errorHandler)
  return app
}
