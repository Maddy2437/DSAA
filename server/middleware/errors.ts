import type { ErrorRequestHandler } from 'express'
import OpenAI from 'openai'
export class PublicError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

export const errors: ErrorRequestHandler = (error, _req, res, _next) => {
  if (res.destroyed) return
  let status = 500,
    message = 'Something went wrong. Please try again.'
  if (error instanceof PublicError) {
    status = error.status
    message = error.message
  } else if (error?.type === 'entity.too.large') {
    status = 413
    message = 'The request is too large. Shorten your problem or context.'
  } else if (error?.type === 'entity.parse.failed') {
    status = 400
    message = 'Invalid JSON request.'
  } else if (error instanceof OpenAI.APIConnectionTimeoutError || error?.name === 'TimeoutError') {
    status = 504
    message = 'Generation timed out. Try a shorter problem or retry.'
  } else if (error instanceof OpenAI.APIError) {
    status = 502
    message = 'The AI service could not generate a solution. Please try again later.'
    if (error.status === 429) {
      status = 429
      message = 'The AI service is busy or out of quota. Please retry later.'
    } else if ([401, 403, 404].includes(error.status ?? 0)) {
      status = 503
      message = 'Check the server’s OpenAI API key and model access.'
    }
  }
  res.status(status).json({ error: message })
}
