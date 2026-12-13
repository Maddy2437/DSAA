import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { env } from '../server/config/env'
import { solve } from '../server/services/solve'
import { examples } from '../src/utils/examples'

if (!env.OPENAI_API_KEY) throw new Error('Set OPENAI_API_KEY for the paid live generation suite.')
const compile = process.env.CHECK_CPP === '1'
for (const { name, problem } of examples) {
  const lesson = await solve(
    {
      problem,
      context: 'Include all definitions and a main function.',
      language: 'C++',
      research: true,
    },
    AbortSignal.timeout(225000),
  )
  assert(lesson.approaches.length > 0)
  console.log(name, lesson.research)
  for (const a of lesson.approaches) {
    console.log(a.name, a.time, a.space)
    if (compile) {
      // Only opt in within an isolated, disposable environment. Never execute generated programs.
      const check = spawnSync('g++', ['-std=c++17', '-fsyntax-only', '-x', 'c++', '-'], {
        input: a.lines.map((l) => l.code).join('\n'),
        timeout: 12000,
        encoding: 'utf8',
        env: { PATH: process.env.PATH },
      })
      assert.equal(check.status, 0, check.error?.message ?? check.stderr)
    }
  }
}
