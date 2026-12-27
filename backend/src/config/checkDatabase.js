import mongoose from 'mongoose'
import { connectDatabase, DATABASE_NAME } from './database.js'
import { getConfig } from './env.js'

try {
  const config = getConfig()
  await connectDatabase(config.mongoUri)
  await mongoose.connection.db.command({ ping: 1 })
  console.info(`MongoDB ping succeeded for ${DATABASE_NAME}.`)
} catch (error) {
  console.error(`MongoDB connectivity check failed: ${error.message}`)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
