import childProcess from 'node:child_process'
import { fileURLToPath } from 'node:url'

const runner = fileURLToPath(new URL('./scan.mjs', import.meta.url))

export const scanner = {
  version: '1',
  async scan (input) {
    const result = childProcess.spawnSync('pnpm', [
      '--silent', 'dlx', 'bun@tool:1.5.0',
      '--no-install', '--no-env-file', runner,
    ], {
      cwd: new URL('.', import.meta.url),
      input: JSON.stringify(input),
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'inherit'],
      maxBuffer: 16 * 1024 * 1024,
      timeout: 270_000,
      windowsHide: true,
    })
    if (result.error) throw result.error
    if (result.status !== 0) {
      throw new Error(`Socket scanner stopped with ${result.signal ?? 'exit code ' + result.status}`)
    }
    const advisories = JSON.parse(result.stdout)
    if (!Array.isArray(advisories)) throw new Error('Expected an array of Socket advisories')
    return advisories
  },
}
