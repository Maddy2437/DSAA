import express from 'express'
import helmet from 'helmet'
import { api } from './routes/api.js'
import { errors } from './middleware/errors.js'
export function createApp({ serveFrontend = true } = {}) {
  const app = express()
  app.use(helmet({ contentSecurityPolicy: { directives: { 'upgrade-insecure-requests': null } } }))
  app.use('/api', express.json({ limit: '96kb' }), api())
  if (serveFrontend) app.use(express.static('dist/client'))
  app.use(errors)
  return app
}
