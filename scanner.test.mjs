import assert from 'node:assert/strict'
import childProcess from 'node:child_process'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { scanner } from './pnpmfile.mjs'

const input = {
  packages: [{
    name: 'example',
    version: '1.2.3',
    requestedRange: '^1.2.0',
    tarball: 'https://registry.example.org/example/-/example-1.2.3.tgz',
  }],
}

test('forwards a Socket rejection through the Bun runner', async (t) => {
  const preload = fileURLToPath(new URL('./fixtures/socket.mjs', import.meta.url))
  const { spawnSync } = childProcess
  t.mock.method(childProcess, 'spawnSync', (command, args, options) => {
    return spawnSync(command, [...args.slice(0, -1), '--preload', preload, args.at(-1)], options)
  })
  assert.equal(scanner.version, '1')
  const results = await scanner.scan(input)
  assert.equal(results.length, 1)
  assert.equal(results[0].level, 'fatal')
  assert.equal(results[0].package, 'pkg:npm/example@1.2.3')
  assert.match(results[0].description, /Blocked by test policy/)
})

test('passes packages on stdin and accepts a clean scan', async (t) => {
  t.mock.method(childProcess, 'spawnSync', (command, args, options) => {
    assert.equal(command, 'pnx')
    assert.deepEqual(args.slice(0, 2), ['--silent', 'bun@1.5.0'])
    assert.ok(args.includes('--no-install'))
    assert.ok(args.includes('--no-env-file'))
    assert.deepEqual(JSON.parse(options.input), input)
    return { status: 0, stdout: '[]' }
  })
  assert.deepEqual(await scanner.scan(input), [])
})

test('fails closed on runner failures and invalid output', async (t) => {
  const run = t.mock.method(childProcess, 'spawnSync')
  for (const result of [
    { error: new Error('spawn failed') },
    { status: 1, stdout: '[]' },
    { status: null, signal: 'SIGTERM' },
    { status: 0, stdout: 'invalid' },
    { status: 0, stdout: '{}' },
  ]) {
    run.mock.mockImplementation(() => result)
    await assert.rejects(scanner.scan(input))
  }
})
