import OpenAI from 'openai'
import { zodResponseFormat } from 'openai/helpers/zod'
import { z } from 'zod'
import { env } from '../config/env.js'
import { PublicError } from '../middleware/errors.js'
import { analysisSchema, generationSchema } from '../../shared/contracts.js'
import { validAnalysis, validGeneration } from '../validation/output.js'
import { analyzePrompt, teachPrompt } from './prompts.js'

export const formats = {
  analysis: zodResponseFormat(analysisSchema, 'analysis'),
  lesson: zodResponseFormat(generationSchema, 'lesson'),
}
export function createModel() {
  if (!env.OPENAI_API_KEY)
    throw new PublicError(
      503,
      'AI generation needs an OpenAI API key. Set OPENAI_API_KEY on the server and restart it.',
    )
  const client = new OpenAI({ apiKey: env.OPENAI_API_KEY, maxRetries: 0, timeout: 180000 })
  async function structured<T>(
    stage: keyof typeof formats,
    prompt: string,
    data: unknown,
    validator: z.ZodType<T>,
    signal: AbortSignal,
  ): Promise<T> {
    let feedback = ''
    for (let attempt = 0; attempt < 2; attempt++) {
      const completion = await client.chat.completions.create(
        {
          model: env.OPENAI_MODEL,
          store: false,
          messages: [
            { role: 'system', content: prompt + feedback },
            { role: 'user', content: JSON.stringify(data) },
          ],
          response_format: formats[stage],
          max_completion_tokens: stage === 'analysis' ? 2000 : 16000,
        },
        { signal },
      )
      const choice = completion.choices[0]
      if (choice?.message.refusal || choice?.finish_reason === 'content_filter')
        throw new PublicError(422, 'The model declined this request. Try a different DSA problem.')
      if (choice?.finish_reason === 'length')
        throw new PublicError(
          502,
          'The lesson exceeded the model’s output limit. Try narrowing the problem.',
        )
      const raw = choice?.message.content
      if (!raw) continue
      let parsed: unknown
      try {
        parsed = JSON.parse(raw)
      } catch {
        continue
      }
      const result = validator.safeParse(parsed)
      if (result.success) return result.data
      feedback =
        '\nCorrect these validation errors on this retry: ' +
        result.error.issues
          .filter((i) => i.code === 'custom')
          .map((i) => i.message)
          .join(' ')
    }
    throw new PublicError(502, 'The model returned an incomplete lesson. Please retry.')
  }
  return {
    analyze: (data: unknown, signal: AbortSignal) =>
      structured('analysis', analyzePrompt, data, validAnalysis, signal),
    generate: (data: unknown, signal: AbortSignal) =>
      structured('lesson', teachPrompt, data, validGeneration, signal),
  }
}
