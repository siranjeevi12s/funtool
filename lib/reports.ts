import { createSign } from 'node:crypto'
export async function reports() {
  const property = process.env.GA_PROPERTY_ID,
    email = process.env.GA_CLIENT_EMAIL,
    key = process.env.GA_PRIVATE_KEY
  if (!property || !email || !key || !/^\d+$/.test(property)) return null
  try {
    const now = Math.floor(Date.now() / 1000),
      endpoint = 'https://oauth2.googleapis.com/token'
    const encode = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url')
    const token =
      encode({ alg: 'RS256', typ: 'JWT' }) +
      '.' +
      encode({
        iss: email,
        scope: 'https://www.googleapis.com/auth/analytics.readonly',
        aud: endpoint,
        iat: now,
        exp: now + 1800,
      })
    const sig = createSign('RSA-SHA256').update(token).sign(key.replace(/\\n/g, '\n'), 'base64url')
    const { access_token } = await (
      await fetch(endpoint, {
        method: 'POST',
        body: new URLSearchParams({
          grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
          assertion: token + '.' + sig,
        }),
        signal: AbortSignal.timeout(5000),
      })
    ).json()
    if (!access_token) return null
    async function query(dimensions: string[], metrics: string[]) {
      const res = await fetch(
        'https://analyticsdata.googleapis.com/v1beta/properties/' + property + ':runReport',
        {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + access_token, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            dateRanges: [{ startDate: '28daysAgo', endDate: 'yesterday' }],
            dimensions: dimensions.map((name) => ({ name })),
            metrics: metrics.map((name) => ({ name })),
          }),
          cache: 'no-store',
          signal: AbortSignal.timeout(6000),
        },
      )
      if (!res.ok) throw Error()
      const { rows = [] } = await res.json()
      return rows.map(
        (row: { dimensionValues?: { value: string }[]; metricValues: { value: string }[] }) => [
          ...(row.dimensionValues || []).map((d) => d.value),
          ...row.metricValues.map((m) => Number(m.value)),
        ],
      )
    }
    const [total, visits, events] = await Promise.all([
      query([], ['totalUsers', 'averageSessionDuration']),
      query(['newVsReturning'], ['totalUsers']),
      query(['customEvent:activity', 'eventName'], ['eventCount']),
    ])
    if (!total.length) return null
    const [users, seconds] = total[0]
    const popular = events
      .filter((v: string[]) => v[1] === 'activity_start')
      .map(([slug, , starts]: [string, string, number]) => {
        const completed =
          events.find((v: string[]) => v[0] === slug && v[1] === 'activity_complete')?.[2] || 0
        return {
          slug,
          starts,
          completed,
          abandonment: Math.round(100 * (1 - completed / starts)) + '%',
        }
      })
      .sort((a: { starts: number }, b: { starts: number }) => b.starts - a.starts)
    return {
      users,
      seconds: Math.round(seconds),
      returning:
        Math.round((100 * (visits.find((v: string[]) => v[0] === 'returning')?.[1] || 0)) / users) +
        '%',
      popular,
    }
  } catch {
    return null
  }
}
