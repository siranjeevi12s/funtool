'use client'
import { useApp } from './shell'
import { tamilLegal } from '../lib/tamil'
import { legal } from '../lib/catalog'
import { useState } from 'react'
export default function Feedback({ enabled }: { enabled: boolean }) {
  const [status, set] = useState('')
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL
  return (
    <>
      {email && (
        <a className="accent" href={'mailto:' + email}>
          {email}
        </a>
      )}
      {enabled ? (
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault()
            const value = new FormData(e.currentTarget).get('message')
            try {
              const r = await fetch('/api/manage', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'feedback', value }),
              })
              set(r.ok ? 'Sent. Thank you!' : 'Unable to send. Try later.')
            } catch {
              set('Connection unavailable.')
            }
          }}
        >
          <label>
            Feedback (stored for administrator review)
            <textarea required className="field" name="message" maxLength={1000} />
          </label>
          <button className="btn">Send feedback</button>
          <p role="status">{status}</p>
        </form>
      ) : (
        !email && <p>Contact channel is not configured yet.</p>
      )}
    </>
  )
}

export function LegalText({ slug }: { slug: string }) {
  const { ta } = useApp()
  return (
    <>
      <h1 className="capitalize">
        {ta
          ? (
              {
                privacy: 'தனியுரிமை',
                about: 'அறிமுகம்',
                terms: 'விதிகள்',
                cookies: 'குக்கீ',
                contact: 'தொடர்பு',
                disclaimer: 'பொறுப்புத் துறப்பு',
              } as Record<string, string>
            )[slug]
          : slug}
      </h1>
      <p>{ta ? tamilLegal[slug] : legal[slug]}</p>
    </>
  )
}
