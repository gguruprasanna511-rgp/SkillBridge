import AppError from '../utils/AppError.js'

export function createAiClient(config, fetchImpl = globalThis.fetch) {
  const client = {
    model: config.aiModel || 'gpt-4o-mini',
    configured: Boolean(config.aiApiKey),

    assertConfigured() {
      if (!config.aiApiKey) {
        throw new AppError(503, 'AI features are not configured on the backend.', 'AI_NOT_CONFIGURED')
      }
    },

    async completeJson({ systemPrompt, userPrompt }) {
      client.assertConfigured()
      if (typeof systemPrompt !== 'string' || typeof userPrompt !== 'string') {
        throw new AppError(500, 'AI request prompts are invalid.', 'AI_REQUEST_INVALID')
      }

      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), config.aiTimeoutMs || 20000)
      let response
      try {
        response = await fetchImpl(`${(config.aiApiBaseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '')}/chat/completions`, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${config.aiApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: client.model,
            temperature: 0.2,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
          }),
        })
      } catch (error) {
        if (error.name === 'AbortError') {
          throw new AppError(504, 'The AI provider took too long to respond. Try again.', 'AI_TIMEOUT')
        }
        throw new AppError(502, 'The AI provider could not be reached. Try again later.', 'AI_PROVIDER_UNAVAILABLE')
      } finally {
        clearTimeout(timeout)
      }

      if (!response.ok) {
        const statusCode = response.status === 429 ? 503 : 502
        console.warn('AI provider request failed:', { status: response.status })
        throw new AppError(statusCode, 'The AI provider could not complete this request. Try again later.', 'AI_PROVIDER_FAILED')
      }

      let payload
      try {
        payload = await response.json()
      } catch {
        throw new AppError(502, 'The AI provider returned an invalid response.', 'AI_INVALID_RESPONSE')
      }

      const content = payload?.choices?.[0]?.message?.content
      if (typeof content !== 'string') {
        throw new AppError(502, 'The AI provider returned an invalid response.', 'AI_INVALID_RESPONSE')
      }

      let result
      try {
        result = JSON.parse(content)
      } catch {
        throw new AppError(502, 'The AI provider returned invalid structured data.', 'AI_INVALID_RESPONSE')
      }
      if (!result || typeof result !== 'object' || Array.isArray(result)) {
        throw new AppError(502, 'The AI provider returned invalid structured data.', 'AI_INVALID_RESPONSE')
      }
      return result
    },
  }
  return client
}
