'use client'
import { useState } from 'react'
import { activities, Config, tr } from '../../lib/catalog'
type Dashboard = {
  enabled: boolean
  config: Config
  feedback: { _id: string; message: string }[]
  reports: unknown
}
export default function Admin() {
  const [token, login] = useState(''),
    [data, set] = useState<Dashboard>(),
    [error, msg] = useState(''),
    [json, edit] = useState('')
  async function request(action: string, value?: unknown) {
    msg('')
    try {
      const r = await fetch('/api/manage', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, value }),
      })
      if (!r.ok)
        return msg('Request failed (' + r.status + '). Check access, configuration and input.')
      const d = await r.json()
      set(d)
      edit(
        JSON.stringify(
          { questions: d.config.questions || {}, daily: d.config.daily || {} },
          null,
          2,
        ),
      )
      if (action === 'save') msg('Saved. Reload the site to see changes.')
    } catch {
      msg('Service unavailable')
    }
  }
  return (
    <main className="game panel stack">
      <h1>FunVerse Admin</h1>
      <b role="status">{error}</b>
      {!data ? (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault()
            request('load')
          }}
        >
          <input
            aria-label="Admin secret"
            className="field"
            type="password"
            required
            value={token}
            onChange={(e) => login(e.target.value)}
          />
          <button className="btn">Sign in</button>
        </form>
      ) : (
        <>
          <button
            onClick={() => {
              set(undefined)
              login('')
              edit('')
            }}
          >
            Sign out
          </button>
          <h3>GA4 • last 28 full days</h3>
          <p>
            Visitors, average session seconds, returning users and activities ranked by starts.
            Abandonment is estimated from incomplete starts.
          </p>
          <pre className="overflow-auto">
            {data.reports
              ? JSON.stringify(data.reports, null, 2)
              : 'Reports unavailable or no data'}
          </pre>
          {!data.enabled ? (
            <p>Connect Netlify Blobs or Atlas to manage content and feedback.</p>
          ) : (
            <>
              <form
                className="stack"
                key={JSON.stringify(data.config)}
                onSubmit={(e) => {
                  e.preventDefault()
                  const f = new FormData(e.currentTarget)
                  try {
                    request('save', {
                      ...JSON.parse(json),
                      disabled: activities.filter((a) => !f.has(a.slug)).map((a) => a.id),
                      ads: f.has('ads'),
                      placements: f.getAll('placement'),
                    })
                  } catch {
                    msg('Invalid JSON')
                  }
                }}
              >
                <h3>Enabled activities</h3>
                {activities.map((a) => (
                  <label key={a.slug}>
                    <input
                      name={a.slug}
                      type="checkbox"
                      defaultChecked={!data.config.disabled?.includes(a.id)}
                    />{' '}
                    {tr(a.title, false)}
                  </label>
                ))}
                <label>
                  <input name="ads" type="checkbox" defaultChecked={data.config.ads !== false} />{' '}
                  Allow configured ad placements
                </label>
                <div className="actions">
                  {['feed', 'banner', 'games', 'reward'].map((key) => (
                    <label key={key}>
                      <input
                        type="checkbox"
                        name="placement"
                        value={key}
                        defaultChecked={data.config.placements?.includes(key) ?? true}
                      />{' '}
                      {key}
                    </label>
                  ))}
                </div>
                <h3>Quiz and daily puzzle overrides</h3>
                <p>Use the JSON formats in README. Empty objects restore built-in content.</p>
                <textarea
                  aria-label="Question overrides"
                  className="field font-mono h-64"
                  value={json}
                  onChange={(e) => edit(e.target.value)}
                />
                <button className="btn">Save changes</button>
              </form>
              <h3>Recent feedback</h3>
              {data.feedback.map((f) => (
                <div key={f._id} className="row">
                  <p className="break-all">{f.message}</p>
                  <button onClick={() => request('delete', f._id)}>Delete</button>
                </div>
              ))}
            </>
          )}
          <p>Leaderboards are device-only. No public entries to moderate.</p>
        </>
      )}
    </main>
  )
}
