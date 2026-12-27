import { Router } from 'express'
import mongoose from 'mongoose'
import asyncHandler from '../utils/asyncHandler.js'
import authRoutes from './authRoutes.js'
import profileRoutes from './profileRoutes.js'
import skillRoutes from './skillRoutes.js'
import assessmentRoutes from './assessmentRoutes.js'
import skillGapRoutes from './skillGapRoutes.js'
import roadmapRoutes from './roadmapRoutes.js'
import projectRoutes from './projectRoutes.js'
import progressRoutes from './progressRoutes.js'
import certificateRoutes from './certificateRoutes.js'
import contactRoutes from './contactRoutes.js'
import careerGoalRoutes from './careerGoalRoutes.js'
import resourceRoutes from './resourceRoutes.js'
import progressEntryRoutes from './progressEntryRoutes.js'
import achievementRoutes from './achievementRoutes.js'
import aiRoutes from './aiRoutes.js'

const router = Router()
router.get('/health', asyncHandler(async (req, res) => {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    return res.status(503).json({ data: { status: 'unavailable', database: 'disconnected' } })
  }
  try {
    await mongoose.connection.db.command({ ping: 1 })
  } catch (error) {
    console.error('MongoDB health check failed:', { name: error.name, code: error.code })
    return res.status(503).json({ data: { status: 'unavailable', database: 'disconnected' } })
  }
  return res.status(200).json({
    data: { status: 'ok', database: 'connected', databaseName: mongoose.connection.name },
  })
}))
router.use('/auth', authRoutes)
router.use('/profile', profileRoutes)
router.use('/skills', skillRoutes)
router.use('/assessments', assessmentRoutes)
router.use('/skill-gaps', skillGapRoutes)
router.use('/career-goals', careerGoalRoutes)
router.use('/roadmaps', roadmapRoutes)
router.use('/projects', projectRoutes)
router.use('/progress', progressRoutes)
router.use('/progress/entries', progressEntryRoutes)
router.use('/resources', resourceRoutes)
router.use('/achievements', achievementRoutes)
router.use('/certificates', certificateRoutes)
router.use('/ai', aiRoutes)
router.use('/contact', contactRoutes)

export default router
