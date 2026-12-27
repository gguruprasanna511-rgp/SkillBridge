import mongoose from 'mongoose'
import createApp from './app.js'
import { connectDatabase } from './config/database.js'
import { getConfig } from './config/env.js'

async function startServer() {
  const config = getConfig()
  await connectDatabase(config.mongoUri)

  const app = createApp(config)
  const server = await new Promise((resolve, reject) => {
    const listener = app.listen(config.port, '0.0.0.0', () => resolve(listener))
    listener.once('error', reject)
  })
  console.info(`SkillBridge API listening on 0.0.0.0:${config.port}`)

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      server.close(async (error) => {
        if (error) {
          console.error('HTTP server shutdown failed:', error)
          process.exitCode = 1
        }
        await mongoose.disconnect()
      })
    })
  }
}

startServer().catch((error) => {
  console.error('Backend startup failed:', error.message)
  process.exitCode = 1
})
