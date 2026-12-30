import assert from 'node:assert/strict'

delete Bun.env.SOCKET_API_TOKEN
Bun.env.XDG_DATA_HOME = import.meta.dir
globalThis.fetch = async (url) => {
  const request = new URL(url)
  assert.equal(request.origin, 'https://firewall-api.socket.dev')
  const inputPurl = decodeURIComponent(request.pathname.slice('/purl/'.length))
  assert.equal(inputPurl, 'pkg:npm/example@1.2.3')
  return Response.json({
    inputPurl,
    alerts: [{ action: 'error', type: 'test', props: { description: 'Blocked by test policy' } }],
  })
}
