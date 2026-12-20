// Save as delight.mjs and run with Node.js 18 or later.
import { randomBytes, randomUUID } from 'node:crypto'
import { request } from 'node:http'
import { setTimeout as wait } from 'node:timers/promises'

const port = PORT_NUMBER
const token = randomBytes(32).toString('hex')
const action = process.argv[2]
if (action && !['launch','install','backup','run','events'].includes(action)) {
  throw Error('Choose launch, install, backup, run or events.')
}
function call(path, method = 'GET', id, after) {
  return new Promise((resolve, reject) => {
    const req = request({
      hostname: '127.0.0.1', port, path, method,
      agent: false, timeout: 2500,
      headers: {
        Authorization: 'Bearer ' + token,
        'X-Delight-App': 'Node example',
        ...(after !== undefined ? { 'X-Delight-After': String(after) } : {}),
        ...(id ? { 'X-Delight-Request': id } : {})
      }
    }, res => {
      let body = ''
      res.on('data', chunk => { body += chunk })
      res.on('error', reject)
      res.on('end', () => {
        try { resolve([res.statusCode, JSON.parse(body)]) }
        catch { reject(Error('Invalid response')) }
      })
    })
    req.on('error', reject)
    req.on('timeout', () => req.destroy(Error('Timed out')))
    req.end()
  })
}

const [status, pair] = await call('/v1/pair', 'POST')
if (status !== 202) throw Error('Choose Pair app and run again.')
console.log('Approve only if this code matches:', pair.code)
for (let i = 0; i < 60; i++) {
  await wait(1000)
  const [code, data] = await call('/v1/access')
  if (code === 200) {
    console.log('Access:', data)
    if (data.status) console.log((await call('/v1/status'))[1])
    break
  }
  if (code !== 401 || i === 59) throw Error('Pairing ended.')
}

if (action === 'events') {
  console.log('Enable events in Permissions. Press Ctrl+C to exit.')
  let cursor = 0
  while (true) {
    await wait(3000)
    const [code, data] = await call('/v1/events', 'GET', undefined, cursor)
    if (code === 403) continue
    if (code !== 200) throw Error('Event feed unavailable.')
    if (data.gap) console.log('Some events are no longer available.')
    for (const event of data.events) console.log(event)
    cursor = data.cursor
  }
} else if (action) {
  console.log('Select a target in Permissions and save within 90 seconds.')
  for (let i = 0; i < 90; i++) {
    const [code, access] = await call('/v1/access')
    if (code !== 200) throw Error('Disconnected.')
    if (access.actions.includes(action)) break
    if (i === 89) throw Error('No permission for this action.')
    await wait(1000)
  }
  const id = randomUUID()
  const [accepted] = await call('/v1/actions/' + action, 'POST', id)
  if (accepted !== 202) throw Error('Request rejected.')
  console.log('Review the request in Delight.')
  for (let i = 0; i < 300; i++) {
    await wait(1000)
    const [code, result] = await call('/v1/result', 'GET', id)
    if (code !== 200) throw Error('Result unavailable.')
    if (!['pending','running'].includes(result.state)) {
      console.log(result)
      break
    }
    if (i === 299) console.log('Check Delight for the final result.')
  }
}
