import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  evaluateProjectAssistant,
  generateLearningRoadmap,
  generateReadinessReport,
  generateSkillGap,
  recommendCareers,
  recommendProjects,
  recommendResources,
} from '../src/services/aiAnalysisService.js'

const context = {
  targetCareer: 'Frontend Developer',
  educationLevel: 'Undergraduate',
  experienceYears: 1,
  skills: [{ name: 'JavaScript', level: 'Intermediate' }],
  requiredSkills: [
    { name: 'JavaScript', currentLevel: 'Intermediate', targetLevel: 'Advanced', importance: 'Core', gap: 1, status: 'developing' },
    { name: 'React', currentLevel: 'Not assessed', targetLevel: 'Intermediate', importance: 'Core', gap: 2, status: 'missing' },
  ],
}

function fakeAi(result) {
  return { completeJson: async () => result }
}

test('validates AI skill-gap priorities against the career catalog', async () => {
  const result = await generateSkillGap(context, fakeAi({
    summary: 'Build React foundations, then deepen JavaScript.',
    priorityOrder: [{ skillName: 'React', priority: 'high', reason: 'It is not yet in the profile.' }],
  }))
  assert.equal(result.priorityOrder[0].skillName, 'React')
  await assert.rejects(
    generateSkillGap(context, fakeAi({ summary: 'ok', priorityOrder: [{ skillName: 'Unlisted skill', priority: 'high', reason: 'x' }] })),
    { code: 'AI_INVALID_RESPONSE' },
  )
})

test('validates ranked career recommendations against supplied career options', async () => {
  const result = await recommendCareers({
    ...context,
    careerOptions: [{ title: 'Frontend Developer' }, { title: 'Data Analyst' }],
  }, fakeAi({
    recommendations: [{
      career: 'Frontend Developer',
      fitScore: 72,
      rationale: 'Several foundational skills transfer.',
      strengths: ['JavaScript'],
      gaps: ['React'],
    }],
  }))
  assert.equal(result.recommendations[0].fitScore, 72)
  await assert.rejects(
    recommendCareers({ ...context, careerOptions: [{ title: 'Frontend Developer' }] }, fakeAi({ recommendations: [{ career: 'Astronaut', fitScore: 99, rationale: 'x', strengths: [], gaps: [] }] })),
    { code: 'AI_INVALID_RESPONSE' },
  )
})

test('validates and returns a bounded personalized learning roadmap', async () => {
  const result = await generateLearningRoadmap(context, fakeAi({
    title: 'Frontend foundations',
    items: [
      { title: 'JavaScript practice', skill: 'JavaScript', description: 'Practice functions and arrays.', estimatedHours: 4 },
      { title: 'React components', skill: 'React', description: 'Build reusable components.', estimatedHours: 5 },
      { title: 'React state', skill: 'React', description: 'Practice form state.', estimatedHours: 3 },
    ],
  }))
  assert.equal(result.items.length, 3)
  assert.equal(result.items[1].skill, 'React')
  await assert.rejects(
    generateLearningRoadmap(context, fakeAi({ title: 'Bad plan', items: [{ title: 'Bad', skill: 'Cloud security', description: 'No', estimatedHours: 1 }] })),
    { code: 'AI_INVALID_RESPONSE' },
  )
})

test('matches AI resource suggestions only to the server resource catalog', async () => {
  const resources = [{
    _id: 'resource-1',
    title: 'React basics',
    skills: ['React'],
    format: 'course',
    level: 'Beginner',
    description: 'A catalog course.',
    provider: 'SkillBridge',
    url: 'https://example.test/course',
    estimatedMinutes: 45,
  }]
  const result = await recommendResources(context, resources, fakeAi({
    recommendations: [{ skill: 'React', topic: 'Component fundamentals', preferredFormat: 'course', rationale: 'Start with reusable UI.' }],
  }))
  assert.equal(result.recommendations[0].catalogMatches[0].title, 'React basics')
  assert.equal(result.recommendations[0].catalogMatches[0].url, 'https://example.test/course')
  await assert.rejects(
    recommendResources(context, resources, fakeAi({ recommendations: [{ skill: 'React', topic: 'Basics', preferredFormat: 'unknown', rationale: 'x' }] })),
    { code: 'AI_INVALID_RESPONSE' },
  )
})

test('validates AI project suggestions against the fixed project catalog', async () => {
  const projects = [{
    id: 'starter-project',
    title: 'Portfolio starter',
    description: 'Build a portfolio.',
    skills: ['HTML', 'CSS'],
    difficulty: 'Beginner',
    estimatedHours: 4,
  }]
  const result = await recommendProjects(context, projects, fakeAi({
    recommendations: [{ projectId: 'starter-project', rationale: 'It builds practical web fundamentals.' }],
  }))
  assert.equal(result.recommendations[0].id, 'starter-project')
  await assert.rejects(
    recommendProjects(context, projects, fakeAi({ recommendations: [{ projectId: 'untrusted-id', rationale: 'x' }] })),
    { code: 'AI_INVALID_RESPONSE' },
  )
})

test('returns coaching-only project evaluation and rejects invalid scores', async () => {
  const result = await evaluateProjectAssistant(
    { title: 'Portfolio starter', skills: ['HTML'], difficulty: 'Beginner' },
    'I built a responsive landing page and tested it on mobile.',
    fakeAi({
      score: 80,
      summary: 'The evidence describes a useful responsive outcome.',
      strengths: ['Responsive layout'],
      improvements: ['Include an accessibility check'],
      nextStep: 'Test keyboard navigation.',
    }),
  )
  assert.equal(result.score, 80)
  assert.match(result.disclaimer, /not a verified grade/)
  await assert.rejects(
    evaluateProjectAssistant({}, 'A sufficiently long evidence summary.', fakeAi({ score: 101, summary: 'x', strengths: ['x'], improvements: ['x'], nextStep: 'x' })),
    { code: 'AI_INVALID_RESPONSE' },
  )
})

test('calculates readiness score from metrics and validates explanatory fields', async () => {
  const result = await generateReadinessReport(context, {
    skillCoverage: 80,
    roadmapCompletion: 50,
    evaluatedProjects: 1,
  }, fakeAi({
    summary: 'Progress is strongest in core JavaScript.',
    strengths: ['Consistent learning'],
    focusAreas: [{ skillName: 'React', reason: 'It is not yet in the profile.' }],
    nextActions: ['Build a small React component.'],
  }))
  assert.equal(result.readinessScore, 70)
  assert.deepEqual(result.scoreBasis, { skillCoverage: 80, roadmapCompletion: 50, projectEvidence: 50 })
  await assert.rejects(
    generateReadinessReport(context, { skillCoverage: 50, roadmapCompletion: 0, evaluatedProjects: 0 }, fakeAi({
      summary: 'Progress.',
      strengths: [],
      focusAreas: [{ skillName: 'Unlisted', reason: 'x' }],
      nextActions: ['Practice.'],
    })),
    { code: 'AI_INVALID_RESPONSE' },
  )
})
