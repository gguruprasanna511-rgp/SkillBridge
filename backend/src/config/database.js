import mongoose from 'mongoose'

export const DATABASE_NAME = 'skillbridge_ai'

export async function connectDatabase(uri) {
  if (!/^mongodb(\+srv)?:\/\//i.test(uri)) {
    throw new Error('MONGODB_URI must be a MongoDB connection string.')
  }
  if (uri.includes('<') || uri.includes('>')) {
    throw new Error('Replace the MongoDB URI placeholders with your Atlas cluster and database credentials.')
  }

  if (mongoose.connection.readyState === 1) {
    if (mongoose.connection.name !== DATABASE_NAME) {
      throw new Error(`Mongoose is already connected to an unexpected database, not ${DATABASE_NAME}.`)
    }
    return mongoose.connection
  }

  mongoose.set('strictQuery', true)
  try {
    await mongoose.connect(uri, {
      dbName: DATABASE_NAME,
      serverSelectionTimeoutMS: 10000,
    })
  } catch (error) {
    throw new Error(
      `MongoDB connection failed (${error.name}). Check the Atlas URI, credentials, DNS, and Network Access allowlist.`,
      { cause: error },
    )
  }
  console.info(`Connected to MongoDB database ${DATABASE_NAME}.`)
  return mongoose.connection
}
