import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import createApp from '../src/app.js'
import { connectDatabase } from '../src/config/database.js'
import Student from '../src/models/Student.js'
import User from '../src/models/User.js'
import StudentProfile from '../src/models/StudentProfile.js'
import Skill from '../src/models/Skill.js'
import Assessment from '../src/models/Assessment.js'
import AssessmentResult from '../src/models/AssessmentResult.js'
import CareerGoal from '../src/models/CareerGoal.js'
import SkillGapAnalysis from '../src/models/SkillGapAnalysis.js'
import Roadmap from '../src/models/Roadmap.js'
import LearningResource from '../src/models/LearningResource.js'
import Project from '../src/models/Project.js'
import ProjectSubmission from '../src/models/ProjectSubmission.js'
import Progress from '../src/models/Progress.js'
import Achievement from '../src/models/Achievement.js'
import Certificate from '../src/models/Certificate.js'

const config = {
  nodeEnv: 'test',
  jwtSecret: 'unit-test-only-secret-that-is-long-enough',
  corsOrigins: ['http://localhost:5173'],
}

const app = createApp(config)
let server
let baseUrl

before(async () => {
  server = app.listen(0, '127.0.0.1')
  await new Promise((resolve, reject) => {
    server.once('listening', resolve)
    server.once('error', reject)
  })
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`
})

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
})

test('health reports that an unconfigured database is unavailable', async () => {
  const response = await fetch(`${baseUrl}/health`)
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { data: { status: 'unavailable', database: 'disconnected' } })
})

test('database setup rejects non-MongoDB connection strings', async () => {
  await assert.rejects(connectDatabase('https://example.invalid'), /MONGODB_URI must be a MongoDB connection string/)
  await assert.rejects(connectDatabase('mongodb+srv://<db_user>:<db_password>@<cluster>/<database>'), /Replace the MongoDB URI placeholders/)
})

test('database connector targets skillbridge_ai without printing the URI', async (context) => {
  const originalConnect = mongoose.connect
  const originalInfo = console.info
  let options
  const logMessages = []
  mongoose.connect = async (_uri, connectionOptions) => { options = connectionOptions }
  console.info = (...messages) => logMessages.push(messages.join(' '))
  context.after(() => {
    mongoose.connect = originalConnect
    console.info = originalInfo
  })

  const uri = 'mongodb://'
  await connectDatabase(uri)
  assert.equal(options.dbName, 'skillbridge_ai')
  assert.ok(logMessages.every((message) => !message.includes(uri)))
})

test('all requested Mongoose models use timestamps and User relationships', () => {
  const models = [
    User, StudentProfile, Skill, Assessment, AssessmentResult, CareerGoal,
    SkillGapAnalysis, Roadmap, LearningResource, Project, ProjectSubmission,
    Progress, Achievement, Certificate,
  ]
  assert.equal(new Set(models.map((model) => model.modelName)).size, 14)
  for (const model of models) assert.equal(model.schema.options.timestamps, true, `${model.modelName} timestamps`)
  assert.equal(User.collection.collectionName, 'students')
  assert.equal(Roadmap.modelName, 'LearningRoadmap')
  assert.equal(AssessmentResult.schema.path('user').options.ref, 'User')
})

test('protected routes reject requests without a bearer token', async () => {
  const response = await fetch(`${baseUrl}/profile`)
  assert.equal(response.status, 401)
  assert.equal((await response.json()).error.code, 'AUTHENTICATION_REQUIRED')
})

test('AI generation requires explicit consent and reports an unconfigured provider', async () => {
  const token = jwt.sign({ typ: 'access' }, config.jwtSecret, { subject: new mongoose.Types.ObjectId().toString(), algorithm: 'HS256' })
  const endpoint = `${baseUrl}/ai/skill-gap`
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
  const withoutConsent = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({ consent: false, targetCareer: 'Frontend developer' }),
  })
  assert.equal(withoutConsent.status, 400)
  assert.equal((await withoutConsent.json()).error.code, 'VALIDATION_ERROR')

  const notConfigured = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({ consent: true, targetCareer: 'Frontend developer' }),
  })
  assert.equal(notConfigured.status, 503)
  assert.equal((await notConfigured.json()).error.code, 'AI_NOT_CONFIGURED')
})

test('validation failures use a consistent error response', async () => {
  const response = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'A', email: 'not-an-email', password: 'short' }),
  })
  assert.equal(response.status, 400)
  const payload = await response.json()
  assert.equal(payload.error.code, 'VALIDATION_ERROR')
  assert.deepEqual(payload.error.details.map((item) => item.field), ['name', 'email', 'password'])
})

test('student JSON never includes the stored password hash', () => {
  const student = new Student({ name: 'Test Student', email: 'test@example.com', passwordHash: 'secret-hash' })
  const serialized = JSON.parse(JSON.stringify(student))
  assert.equal(serialized.passwordHash, undefined)
})

test('malformed JSON receives a client error response', async () => {
  const response = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"email":',
  })
  assert.equal(response.status, 400)
  assert.equal((await response.json()).error.code, 'INVALID_JSON')
})

test('CORS allows configured frontend origins', async () => {
  const response = await fetch(`${baseUrl}/health`, { headers: { Origin: 'http://localhost:5173' } })
  assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5173')
})

test('unknown API paths return a JSON 404', async () => {
  const response = await fetch(`${baseUrl}/missing`)
  assert.equal(response.status, 404)
  assert.equal((await response.json()).error.code, 'NOT_FOUND')
})
