import { z } from 'zod'
import type { Source } from '../../shared/contracts.js'
export type Evidence = Source & { excerpt: string }
const domains = [
  'leetcode.com',
  'codeforces.com',
  'atcoder.jp',
  'cses.fi',
  'hackerrank.com',
  'cp-algorithms.com',
  'usaco.guide',
  'geeksforgeeks.org',
  'algs4.cs.princeton.edu',
]
const resultSchema = z.object({ url: z.string(), title: z.string(), content: z.string() })
export async function search(
  query: string,
  apiKey: string,
  signal: AbortSignal,
): Promise<Evidence[]> {
  const response = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    signal: AbortSignal.any([signal, AbortSignal.timeout(7000)]),
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + apiKey },
    body: JSON.stringify({
      query: query.slice(0, 200),
      include_domains: domains,
      max_results: 5,
      search_depth: 'basic',
    }),
  })
  if (!response.ok) return []
  const { results } = z.object({ results: z.array(z.unknown()) }).parse(await response.json())
  const sources = new Map<string, Evidence>()
  for (const entry of results) {
    const result = resultSchema.safeParse(entry)
    if (!result.success || !result.data.content.trim() || !URL.canParse(result.data.url)) continue
    const url = new URL(result.data.url)
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      !domains.some((d) => url.hostname === d || url.hostname.endsWith('.' + d))
    )
      continue
    url.hash = ''
    sources.set(url.href, {
      url: url.href,
      title: result.data.title.slice(0, 160) || url.hostname,
      excerpt: result.data.content.slice(0, 1500),
    })
  }
  return [...sources.values()].slice(0, 5)
}
