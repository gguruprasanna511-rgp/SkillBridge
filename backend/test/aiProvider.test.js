import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createAiClient } from '../src/services/aiProvider.js'

const baseConfig = {
  aiApiBaseUrl: 'https://provider.example/v1',
  aiModel: 'test-model',
  aiTimeoutMs: 1000,
}

test('AI client requires a backend key and returns a safe configuration error', () => {
  const client = createAiClient({ ...baseConfig, aiApiKey: '' })
  assert.throws(() => client.assertConfigured(), { statusCode: 503, code: 'AI_NOT_CONFIGURED' })
})

test('AI client sends the key server-side and parses a JSON completion', async () => {
  let request
  const client = createAiClient({ ...baseConfig, aiApiKey: 'server-only-test-key' }, async (url, options) => {
    request = { url, options }
    return {
      ok: true,
      json: async () => ({ choices: [{ message: { content: '{"summary":"ok"}' } }] }),
    }
  })

  const result = await client.completeJson({ systemPrompt: 'system', userPrompt: '{"task":"test"}' })
  assert.deepEqual(result, { summary: 'ok' })
  assert.equal(request.url, 'https://provider.example/v1/chat/completions')
  assert.equal(request.options.headers.Authorization, 'Bearer server-only-test-key')
  assert.equal(JSON.parse(request.options.body).model, 'test-model')
})

test('AI client maps HTTP failures without returning provider error details', async () => {
  const client = createAiClient({ ...baseConfig, aiApiKey: 'test-key' }, async () => ({ ok: false, status: 429 }))
  const originalWarn = console.warn
  console.warn = () => {}
  try {
    await assert.rejects(
      client.completeJson({ systemPrompt: 'system', userPrompt: '{}' }),
      { statusCode: 503, code: 'AI_PROVIDER_FAILED' },
    )
  } finally {
    console.warn = originalWarn
  }
})

test('AI client reports provider timeouts clearly', async () => {
  const client = createAiClient({ ...baseConfig, aiApiKey: 'test-key', aiTimeoutMs: 10 }, (_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => {
      const error = new Error('aborted')
      error.name = 'AbortError'
      reject(error)
    }, { once: true })
  }))
  await assert.rejects(
    client.completeJson({ systemPrompt: 'system', userPrompt: '{}' }),
    { statusCode: 504, code: 'AI_TIMEOUT' },
  )
})

test('AI client rejects invalid provider JSON', async () => {
  const client = createAiClient({ ...baseConfig, aiApiKey: 'test-key' }, async () => ({
    ok: true,
    json: async () => ({ choices: [{ message: { content: 'not json' } }] }),
  }))
  await assert.rejects(
    client.completeJson({ systemPrompt: 'system', userPrompt: '{}' }),
    { statusCode: 502, code: 'AI_INVALID_RESPONSE' },
  )
})
