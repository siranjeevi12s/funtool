import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import assert from 'node:assert/strict'
const token = randomBytes(32).toString('hex')
const server = spawn(
  'node',
  ['node_modules/next/dist/bin/next', 'start', '-p', '3102', '-H', '127.0.0.1'],
  {
    env: {
      ...process.env,
      ADMIN_SECRET: token,
      FUNVERSE_BLOBS: 'false',
      MONGODB_URI: '',
      GA_PROPERTY_ID: '',
    },
    stdio: 'ignore',
  },
)
try {
  await new Promise((r) => setTimeout(r, 1600))
  const call = (action, value, secret = token) =>
    fetch('http://127.0.0.1:3102/api/manage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + secret },
      body: JSON.stringify({ action, value }),
    })
  assert.equal((await call('load', null, 'wrong')).status, 401)
  assert.equal((await call('load')).status, 200)
  assert.equal((await call('save', { daily: 1 })).status, 422)
  assert.equal((await call('feedback', '')).status, 400)
  for (let i = 0; i < 16; i++) await call('load', null, 'wrong')
  assert.equal((await call('load')).status, 429)
  console.log(
    'Local admin sign-in, rejection, configuration, feedback validation and rate limit checks passed',
  )
} finally {
  server.kill()
}
