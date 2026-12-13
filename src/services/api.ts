import type { Question, Solution } from '../../shared/contracts'
export async function requestSolution(question: Question, signal: AbortSignal): Promise<Solution> {
  let response: Response
  try {
    response = await fetch('/api/solutions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(question),
      signal: AbortSignal.any([signal, AbortSignal.timeout(240000)]),
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'TimeoutError')
      throw new Error('Generation timed out. Try a shorter problem.')
    throw new Error('Could not reach the server. Check your connection and try again.')
  }
  const data = await response.json().catch(() => null)
  if (!response.ok || !data?.approaches?.length)
    throw new Error(data?.error || 'Could not load solutions. Please try again.')
  return data
}
