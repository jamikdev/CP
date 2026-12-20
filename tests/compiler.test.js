import test from 'node:test'
import assert from 'node:assert/strict'
import { initCompiler } from '../src/compiler.js'
import { starter, exampleInput } from '../src/starter.js'

const compiler = await initCompiler()
const run = (code, input = '', std = 17) => compiler({ code, input, std, name: 'main.cpp' })
test('starter and repeat with different stdin', async () => {
  const first = await run(starter, exampleInput)
  assert.equal(first.output, '15\n', first.error)
  assert.equal((await run(starter, '4\n-5 8 10 12')).output, '25\n')
})
test('input and output files are mounted for each run', async () => {
  const result = await run(
    `#include <cstdio>
  int main() {
    freopen("input.txt", "r", stdin);
    freopen("output.txt", "w", stdout);
    int x; scanf("%d", &x); printf("%d", x*x);
  }`,
    '9',
  )
  assert.equal(result.output, '81', result.error)
})
test('errors include source location', async () => {
  const result = await run('int main(){ int x = ; }')
  assert.match(result.error, /main.cpp:1:/)
})
test('C++20 with ranges and GNU-style umbrella header', async () => {
  const result = await run(
    `#include <bits/stdc++.h>
  int main(){ std::vector<int> a{8,2,4}; std::ranges::sort(a); std::cout << a.front(); }`,
    '',
    20,
  )
  assert.equal(result.output, '2', result.error)
})
test('C++23 standard, no stale output after a failed compilation', async () => {
  const result = await run(
    `#include <cstdio>
    static_assert(__cplusplus >= 202302L);
    int main() { puts("Salom!"); }`,
    '',
    23,
  )
  assert.equal(result.output, 'Salom!\n', result.error)
  const failure = await run('int main(){broken;}')
  assert.equal(failure.status, 'Compile error')
  assert.equal(failure.output, undefined)
})
test('a nonzero exit preserves diagnostic text', async () => {
  const result = await run('#include <cstdio>\nint main(){fputs("Oops",stderr);return 1;}')
  assert.equal(result.status, 'Exit code 1')
  assert.equal(result.error, 'Oops')
})
