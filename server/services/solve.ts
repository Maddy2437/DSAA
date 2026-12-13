import type { Question, Solution } from '../../shared/contracts.js'
import { PublicError } from '../middleware/errors.js'
import { createModel } from './model.js'
import { search, type Evidence } from './search.js'
import { env } from '../config/env.js'

export async function solve(
  question: Question,
  signal: AbortSignal,
  model = createModel(),
  lookup = search,
  key = env.TAVILY_API_KEY,
): Promise<Solution> {
  const { isProblem, clarification, searchQuery, ...analysis } = await model.analyze(
    question,
    signal,
  )
  if (!isProblem) throw new PublicError(422, clarification.slice(0, 400))
  let evidence: Evidence[] = []
  let research: Solution['research'] = 'skipped'
  if (question.research && searchQuery?.trim()) {
    if (key) {
      try {
        evidence = await lookup(searchQuery, key, signal)
      } catch {
        signal.throwIfAborted()
      } // Search is optional. Never swallow a cancelled request.
    }
    research = evidence.length ? 'used' : 'unavailable'
  }
  signal.throwIfAborted()
  const lesson = await model.generate({ question, analysis, evidence }, signal)
  return {
    ...lesson,
    analysis,
    language: question.language,
    research,
    sources: evidence.map(({ title, url }) => ({ title, url })),
    verification: 'unverified',
  }
}
