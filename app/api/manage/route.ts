import { timingSafeEqual } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import {
  settings,
  saveSettings,
  storageEnabled,
  submitFeedback,
  recentFeedback,
  deleteFeedback,
} from '../../../lib/db'
import { reports } from '../../../lib/reports'
import { activities, Config } from '../../../lib/catalog'
const buckets = new Map<string, number>()
let minute = 0
function valid(c: Config) {
  const row = (r: string[], n: number) =>
    Array.isArray(r) &&
    r.length === n &&
    r.every((s) => typeof s === 'string' && s.trim() && s.length <= 240)
  return (
    c &&
    typeof c === 'object' &&
    !Array.isArray(c) &&
    Object.keys(c).every((k) =>
      ['disabled', 'ads', 'placements', 'questions', 'daily'].includes(k),
    ) &&
    typeof c.ads === 'boolean' &&
    Array.isArray(c.placements) &&
    c.placements.length <= 4 &&
    c.placements.every((s) => ['feed', 'banner', 'games', 'reward'].includes(s)) &&
    Array.isArray(c.disabled) &&
    c.disabled.every((n) => Number.isInteger(n) && !!activities[n]) &&
    [c.questions, c.daily].every((o) => o && typeof o === 'object' && !Array.isArray(o)) &&
    Object.entries(c.questions!).every(
      ([k, r]) =>
        /^(3-[012]|6-0|7-[01])$/.test(k) &&
        Array.isArray(r) &&
        r.length >= (k.startsWith('7') ? 10 : 1) &&
        r.length <= 15 &&
        r.every((x) => row(x, k.startsWith('3') ? 5 : k.startsWith('6') ? 4 : 3)),
    ) &&
    Object.entries(c.daily!).every(([k, r]) => /^\d{4}-\d\d-\d\d$/.test(k) && row(r, 6))
  )
}
export async function POST(req: Request) {
  const fail = (status: number) => new Response(null, { status })
  const now = Math.floor(Date.now() / 60000)
  if (now !== minute) {
    buckets.clear()
    minute = now
  }
  const ip = req.headers.get('x-vercel-forwarded-for') || 'local'
  const count = buckets.get(ip) || 0
  if (count >= 20 || buckets.size > 5000) return fail(429)
  buckets.set(ip, count + 1)
  if (
    req.headers.get('content-type') !== 'application/json' ||
    Number(req.headers.get('content-length') || Infinity) > 64000
  )
    return fail(400)
  try {
    const { action, value } = await req.json()
    if (action === 'feedback') {
      if (typeof value !== 'string' || !value.trim() || value.length > 1000) return fail(400)
      if (count >= 5) return fail(429)
      await submitFeedback(value.trim())
      return Response.json({ ok: true })
    }
    const secret = process.env.ADMIN_SECRET
    if (!secret || secret.length < 32) return fail(503)
    const given = Buffer.from(req.headers.get('authorization') || ''),
      expected = Buffer.from('Bearer ' + secret)
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return fail(401)
    if (action === 'save') {
      if (!valid(value)) return fail(422)
      await saveSettings(value)
      revalidatePath('/', 'layout')
    } else if (action === 'delete' && typeof value === 'string') {
      if (!(await deleteFeedback(value))) return fail(400)
    } else if (action !== 'load') return fail(400)
    const enabled = storageEnabled()
    return Response.json(
      {
        enabled,
        config: enabled ? await settings() : {},
        feedback: enabled ? await recentFeedback() : [],
        reports: await reports(),
      },
      { headers: { 'Cache-Control': 'private,no-store' } },
    )
  } catch {
    return fail(503)
  }
}
