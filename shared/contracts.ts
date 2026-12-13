import { z } from 'zod'

export const languages = ['C++', 'Python', 'Java', 'JavaScript'] as const
export const problemLimit = 12000
export const contextLimit = 1500
export const inputSchema = z.strictObject({
  problem: z.string().trim().min(5).max(problemLimit),
  context: z.string().trim().max(contextLimit).default(''),
  language: z.enum(languages).default('C++'),
  research: z.boolean().default(true),
})
export type Question = z.infer<typeof inputSchema>

export const analysisSchema = z.strictObject({
  isProblem: z.boolean(),
  clarification: z.string(),
  title: z.string(),
  requirements: z.string(),
  inputs: z.string(),
  outputs: z.string(),
  constraints: z.string(),
  observations: z.array(z.string()),
  expectedComplexity: z.string(),
  edgeCases: z.array(z.string()),
  searchQuery: z.string().nullable(),
})

export const tiers = [
  'Brute Force',
  'Better Approach',
  'Optimal Approach',
  'Alternative Approach',
] as const
const approachSchema = z.strictObject({
  tier: z.enum(tiers),
  name: z.string(),
  intuition: z.string(),
  reasoning: z.string(),
  steps: z.array(z.string()),
  lines: z.array(z.strictObject({ code: z.string(), explanation: z.string() })),
  dryRun: z.strictObject({ input: z.string(), steps: z.array(z.string()), output: z.string() }),
  time: z.string(),
  timeReason: z.string(),
  space: z.string(),
  spaceReason: z.string(),
  edgeCases: z.array(z.string()),
  tradeoff: z.string(),
})
export const generationSchema = z.strictObject({
  approaches: z.array(approachSchema),
  comparison: z.string(),
  constraintNotes: z.string(),
})
export type Analysis = z.infer<typeof analysisSchema>
export type Generation = z.infer<typeof generationSchema>
export type Approach = Generation['approaches'][number]
export type Source = { title: string; url: string }
export type Solution = Generation & {
  analysis: Omit<Analysis, 'isProblem' | 'clarification' | 'searchQuery'>
  language: Question['language']
  sources: Source[]
  research: 'skipped' | 'unavailable' | 'used'
  verification: 'unverified'
}
