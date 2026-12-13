import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { approach } from './sample'

// This executable is built solely from a reviewed, checked-in test fixture.
test(
  'The displayed C++ fixture preserves compilable code and passes binary search cases',
  { skip: spawnSync('g++', ['--version']).status !== 0 },
  (t) => {
    const dir = mkdtempSync(join(tmpdir(), 'algo-test-'))
    t.after(() => rmSync(dir, { recursive: true, force: true }))
    const file = join(dir, 'test')
    const code =
      approach.lines.map((line) => line.code).join('\n') +
      `
 #include <cassert>
 int main(){
   assert(find({},1)==-1);
   assert(find({1,4,7},7)==2);
   assert(find({1,4,7},2)==-1);
   assert(find({1},1)==0);
   assert(find({-2,0,1},-2)==0);
 }`
    const compile = spawnSync(
      'g++',
      ['-std=c++17', '-Wall', '-Wextra', '-x', 'c++', '-', '-o', file],
      { input: code, encoding: 'utf8' },
    )
    assert.equal(compile.status, 0, compile.stderr)
    const run = spawnSync(file, [], { timeout: 2000, encoding: 'utf8' })
    assert.equal(run.status, 0, run.stderr)
  },
)
