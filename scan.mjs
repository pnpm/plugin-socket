import { scanner } from '@socketsecurity/bun-security-scanner'

if (scanner.version !== '1') throw new Error('Unsupported Socket scanner API version')
const advisories = await scanner.scan(await Bun.stdin.json())
console.log(JSON.stringify(advisories))
