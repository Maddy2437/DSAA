import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createApp } from '../server/app'
import { env } from '../server/config/env'
import { formats } from '../server/services/model'
import { solve } from '../server/services/solve'
import { search } from '../server/services/search'
import { validGeneration } from '../server/validation/output'
import { inputSchema } from '../shared/contracts'
import { examples } from '../src/utils/examples'
import { analysis, generation, approach } from './sample'

const signal = new AbortController().signal
const question = inputSchema.parse({ problem: 'Binary Search' })
test('All seven problem examples pass input validation and default to C++', () => {
  assert.equal(examples.length, 7)
  for (const item of examples)
    assert.equal(inputSchema.parse({ problem: item.problem }).language, 'C++')
  for (const invalid of [
    { problem: '    ' },
    { problem: 'x'.repeat(12001) },
    { ...question, context: 'x'.repeat(1501) },
    { ...question, language: 'Rust' },
    { ...question, model: 'other' },
  ])
    assert(!inputSchema.safeParse(invalid).success)
})
test('Structured outputs are strict. Reject missing steps, duplicate tiers, code fences, blank explanations and false verification', () => {
  for (const format of Object.values(formats)) assert.equal(format.json_schema.strict, true)
  assert(validGeneration.safeParse(generation).success)
  for (const bad of [
    [],
    [approach, approach],
    [{ ...approach, steps: [] }],
    [{ ...approach, lines: [{ code: 'a\nb', explanation: 'b' }] }],
    [{ ...approach, lines: [{ code: 'x', explanation: ' ' }] }],
    [{ ...approach, time: 'fast' }],
    [{ ...approach, lines: [{ code: '```', explanation: 'x' }] }],
  ])
    assert(!validGeneration.safeParse({ ...generation, approaches: bad }).success)
  assert(!validGeneration.safeParse({ ...generation, verification: 'verified' }).success)
})
test('Search is conditional and outages are recoverable', async () => {
  let calls = 0
  const offline = async () => {
    calls++
    throw new Error('network')
  }
  const model = { analyze: async () => analysis, generate: async () => generation }
  assert.equal((await solve(question, signal, model, offline, 'test')).research, 'skipped')
  model.analyze = async () => ({ ...analysis, searchQuery: 'binary search' })
  assert.equal(
    (await solve({ ...question, research: false }, signal, model, offline, 'test')).research,
    'skipped',
  )
  assert.equal((await solve(question, signal, model, offline, 'test')).research, 'unavailable')
  assert.equal(calls, 1)
  const source = { title: 'Reference', url: 'https://cp-algorithms.com/' }
  const result = await solve(
    question,
    signal,
    model,
    async () => [{ ...source, excerpt: 'test' }],
    'test',
  )
  assert.deepEqual(result.sources, [source])
  assert.equal(result.verification, 'unverified')
  assert(!('searchQuery' in result.analysis))
})
test('Skip off-topic requests before spending a second generation call', async () => {
  await assert.rejects(
    solve(question, signal, {
      analyze: async () => ({ ...analysis, isProblem: false, clarification: 'Provide a task' }),
      generate: async () => assert.fail(),
    }),
    /Provide a task/,
  )
})
test('Only distinct HTTPS results on approved source domains reach the model', async (t) => {
  const urls = [
    'https://leetcode.com/problems/two-sum/',
    'https://leetcode.com/problems/two-sum/#x',
    'javascript:alert(1)',
    'https://leetcode.com.fake.example/',
    'http://leetcode.com/',
    'malformed',
  ]
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ results: urls.map((url) => ({ url, title: 'Title', content: 'Excerpt' })) }),
  )
  assert.deepEqual(
    (await search('two sum', 'test', signal)).map((s) => s.url),
    [urls[0]],
  )
})
test('HTTP endpoint validates requests, handles missing config, limits requests, and does not leak errors', async (t) => {
  const old = env.OPENAI_API_KEY
  env.OPENAI_API_KEY = undefined
  t.after(() => {
    env.OPENAI_API_KEY = old
  })
  const server = createApp().listen(0, '127.0.0.1')
  t.after(() => {
    server.close()
  })
  await once(server, 'listening')
  const address = server.address()
  assert(address && typeof address !== 'string')
  const post = (body: string) =>
    fetch('http://127.0.0.1:' + address.port + '/api/solutions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    })
  assert.equal((await post('invalid')).status, 400)
  assert.equal((await post('{}')).status, 400)
  for (const { problem } of examples) {
    const r = await post(JSON.stringify({ problem }))
    assert.equal(r.status, 503)
    assert.deepEqual(Object.keys(await r.json()), ['error'])
  }
  await post('{}')
  await post('{}')
  assert.equal((await post('{}')).status, 429)
})
test('SDK transport contract handles an invalid lesson, retries validation, and returns only app fields', async (t) => {
  const old = env.OPENAI_API_KEY
  env.OPENAI_API_KEY = 'unit-test'
  t.after(() => {
    env.OPENAI_API_KEY = old
  })
  const responses = [analysis, { ...generation, approaches: [] }, generation]
  const calls: string[] = []
  t.mock.method(globalThis, 'fetch', async (_url: unknown, init: RequestInit) => {
    const body = JSON.parse(String(init.body))
    calls.push(body.response_format.json_schema.name)
    return Response.json({
      choices: [
        {
          message: { role: 'assistant', content: JSON.stringify(responses.shift()) },
          finish_reason: 'stop',
        },
      ],
    })
  })
  const result = await solve(question, signal)
  assert.deepEqual(calls, ['analysis', 'lesson', 'lesson'])
  assert.deepEqual(result.approaches, [approach])
})
