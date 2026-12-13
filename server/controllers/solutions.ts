import type { RequestHandler } from 'express'
import { inputSchema } from '../../shared/contracts.js'
import { PublicError } from '../middleware/errors.js'
import { solve } from '../services/solve.js'

export const solutions: RequestHandler = async (req, res) => {
  res.set('Cache-Control', 'no-store')
  const input = inputSchema.safeParse(req.body)
  if (!input.success)
    throw new PublicError(
      400,
      'Enter a problem of 5–12,000 characters, a supported language and up to 1,500 characters of context.',
    )
  const controller = new AbortController()
  const timeout = AbortSignal.timeout(225000)
  const cancel = () => controller.abort()
  res.once('close', cancel)
  try {
    res.json(await solve(input.data, AbortSignal.any([timeout, controller.signal])))
  } catch (error) {
    if (timeout.aborted) throw timeout.reason
    throw error
  } finally {
    res.off('close', cancel)
  }
}
