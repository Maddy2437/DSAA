import { analysisSchema, generationSchema, tiers } from '../../shared/contracts.js'

function filled(value: unknown): boolean {
  if (typeof value === 'string') return !!value.trim()
  if (Array.isArray(value)) return value.length > 0 && value.every(filled)
  if (value && typeof value === 'object') return Object.values(value).every(filled)
  return true
}
export const validAnalysis = analysisSchema.refine(
  ({ isProblem, clarification, searchQuery: _query, ...info }) =>
    isProblem ? filled(info) : !!clarification.trim(),
)
export const validGeneration = generationSchema.superRefine((result, ctx) => {
  const invalid = (message: string) => ctx.addIssue({ code: 'custom', message })
  if (!filled(result) || result.approaches.length > 3)
    invalid('Provide one to three approaches. Fill all fields and omit blank lines.')
  const codeSet = new Set<string>()
  let last = -1
  for (const a of result.approaches) {
    const rank = tiers.indexOf(a.tier)
    if (rank <= last || (last === 2 && rank === 3))
      invalid('Use distinct tiers in increasing order, ending in Optimal or Alternative.')
    last = rank
    if (a.lines.some((line) => /[\r\n]/.test(line.code) || line.code.includes('```')))
      invalid('Provide one raw code line per explanation, without fences.')
    const code = a.lines.map((l) => l.code.trim()).join('\n')
    if (codeSet.has(code)) invalid('Remove duplicate implementations.')
    codeSet.add(code)
    if (!a.time.includes('O(') && !a.time.includes('Θ('))
      invalid('Give time complexity in Big O notation.')
    if (!a.space.includes('O(') && !a.space.includes('Θ('))
      invalid('Give space complexity in Big O notation.')
  }
})
