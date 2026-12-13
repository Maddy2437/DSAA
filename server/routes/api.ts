import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { solutions } from '../controllers/solutions.js'

export function api() {
  const router = Router()
  router.get('/health', (_req, res) => res.json({ ok: true }))
  router.post(
    '/solutions',
    rateLimit({
      limit: 10,
      windowMs: 60000,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: { error: 'Too many requests. Wait a minute before trying again.' },
    }),
    solutions,
  )
  return router
}
