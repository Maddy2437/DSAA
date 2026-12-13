import dotenv from 'dotenv'
import { z } from 'zod'

dotenv.config({ quiet: true })
export const env = z
  .object({
    PORT: z.coerce.number().int().min(1).max(65535).default(3001),
    OPENAI_API_KEY: z.string().trim().optional(),
    OPENAI_MODEL: z.string().trim().min(1).default('gpt-4.1'),
    TAVILY_API_KEY: z.string().trim().optional(),
  })
  .parse(process.env)
