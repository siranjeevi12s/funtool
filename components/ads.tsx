'use client'
import { useEffect, useRef, useState } from 'react'
import { useApp, read, save } from './shell'
const ga = process.env.NEXT_PUBLIC_GA_ID || '',
  pub = process.env.NEXT_PUBLIC_AD_CLIENT || ''
const display =
  process.env.NODE_ENV === 'production' &&
  process.env.NEXT_PUBLIC_ADS_APPROVED === 'true' &&
  /^ca-pub-\d{16}$/.test(pub)
const slots = {
  feed: process.env.NEXT_PUBLIC_FEED_SLOT,
  banner: process.env.NEXT_PUBLIC_BANNER_SLOT,
}
const games = display && process.env.NEXT_PUBLIC_H5_APPROVED === 'true'
const gap = Math.max(180, Number(process.env.NEXT_PUBLIC_BREAK_SECONDS) || 300) * 1000
declare global {
  interface Window {
    dataLayer: unknown[]
    adsbygoogle: unknown[]
    gtag?: (...args: unknown[]) => void
    adBreak?: (options: object) => void
    adConfig?: (options: object) => void
  }
}
function script(id: string, src: string) {
  if (document.getElementById(id)) return
  const s = document.createElement('script')
  s.id = id
  s.src = src
  s.async = true
  s.crossOrigin = 'anonymous'
  document.head.append(s)
}
export function track(name: string, activity: string) {
  if (read('analytics', false)) window.gtag?.('event', name, { activity })
}
export function Consent({ open, close }: { open: boolean; close: () => void }) {
  const { t, config } = useApp()
  const [analytics, setGA] = useState(false),
    [ads, setAds] = useState(false),
    [ask, show] = useState(false)
  useEffect(() => {
    const a = read('analytics', false),
      b = read('advertising', false)
    setGA(a)
    setAds(b)
    show(!!(ga || display) && !read('chosen', false))
    if (a && /^G-[A-Z0-9]+$/.test(ga)) {
      window.dataLayer = window.dataLayer || []
      window.gtag = function () {
        window.dataLayer.push(arguments)
      }
      window.gtag('js', new Date())
      window.gtag('config', ga, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      })
      script('ga', 'https://www.googletagmanager.com/gtag/js?id=' + ga)
    }
    if (b && display && config.ads !== false) {
      window.adsbygoogle = window.adsbygoogle || []
      if (games) {
        window.adBreak = window.adConfig = (o) => window.adsbygoogle.push(o)
        window.adConfig({
          preloadAdBreaks: 'off',
          sound: 'off',
          onReady: () => {
            h5Ready = true
          },
        })
      }
      script('ads', 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + pub)
    }
  }, [])
  function apply(a: boolean, b: boolean) {
    save('analytics', a)
    save('advertising', b)
    save('chosen', true)
    show(false)
    close()
    location.reload()
  }
  if (!open && !ask) return null
  return (
    <aside className="panel fixed bottom-0 left-1/2 -translate-x-1/2 w-[95%] max-w-xl z-20 stack shadow-xl">
      <h3>{t('Privacy choices|தனியுரிமை அமைப்பு')}</h3>
      <p>
        {t(
          'Optional Google cookies for usage reports and advertising. You can change these later.|பயன்பாடு மற்றும் விளம்பரத்திற்கான விருப்ப குக்கீகள்.',
        )}
      </p>
      <label>
        <input type="checkbox" checked={analytics} onChange={(e) => setGA(e.target.checked)} />{' '}
        Google Analytics
      </label>
      <label>
        <input type="checkbox" checked={ads} onChange={(e) => setAds(e.target.checked)} /> Google
        Ads
      </label>
      <div className="actions">
        <button className="btn alt" onClick={() => apply(false, false)}>
          {t('Reject all|நிராகரி')}
        </button>
        <button className="btn" onClick={() => apply(analytics, ads)}>
          {t('Save choices|சேமி')}
        </button>
      </div>
    </aside>
  )
}
export function Ad({ slot }: { slot: keyof typeof slots }) {
  const { config, ready, t } = useApp(),
    el = useRef<HTMLDivElement>(null)
  const active =
    config.placements?.includes(slot) !== false &&
    ready &&
    display &&
    config.ads !== false &&
    read('advertising', false) &&
    /^\d+$/.test(slots[slot] || '')
  useEffect(() => {
    if (!active || !el.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const key = 'ad-' + slot
      if (Date.now() - read(key, 0) < 60000) return
      try {
        ;(window.adsbygoogle = window.adsbygoogle || []).push({})
        save(key, Date.now())
      } catch {}
    })
    observer.observe(el.current)
    return () => observer.disconnect()
  }, [active, slot])
  if (config.ads === false || config.placements?.includes(slot) === false) return null
  if (!active)
    return process.env.NODE_ENV === 'development' ? (
      <div className="ad">Advertisement placeholder • {slot}</div>
    ) : null
  return (
    <div className="ad min-h-40" ref={el}>
      {t('Advertisement|விளம்பரம்')}
      <ins
        className="adsbygoogle block"
        data-ad-client={pub}
        data-ad-slot={slots[slot]}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  )
}
let h5Ready = false
export function gameBreak(resume: () => void) {
  if (
    !games ||
    !h5Ready ||
    !window.adBreak ||
    !read('advertising', false) ||
    Date.now() - read('break', 0) < gap
  )
    return resume()
  let done = false,
    showing = false
  const finish = () => {
    if (!done) {
      done = true
      resume()
    }
  }
  const timer = setTimeout(() => {
    if (!showing) finish()
  }, 2500)
  try {
    window.adBreak({
      type: 'next',
      name: 'replay',
      beforeAd: () => {
        showing = true
        save('break', Date.now())
      },
      adBreakDone: () => {
        clearTimeout(timer)
        finish()
      },
    })
  } catch {
    finish()
  }
}
// Optional cosmetic reward. Ordinary results and replay always remain available.
export function Reward() {
  const { config, t } = useApp()
  const [status, set] = useState('')
  if (
    !games ||
    !h5Ready ||
    process.env.NEXT_PUBLIC_REWARDS_APPROVED !== 'true' ||
    config.ads === false ||
    config.placements?.includes('reward') === false ||
    !read('advertising', false)
  )
    return null
  if (status) return <p role="status">{status}</p>
  if (Date.now() - read('break', 0) < gap) return null
  function offer() {
    const missing = t('No reward available|விளம்பரம் கிடைக்கவில்லை')
    let viewed = false,
      expired = false
    set(t('Checking availability…|தேடுகிறது…'))
    const timeout = setTimeout(() => {
      expired = true
      set(missing)
    }, 3000)
    try {
      window.adBreak?.({
        type: 'reward',
        name: 'bonus-badge',
        beforeReward: (show: () => void) => {
          if (!expired) {
            clearTimeout(timeout)
            show()
          }
        },
        beforeAd: () => save('break', Date.now()),
        adDismissed: () => set(missing),
        adViewed: () => {
          viewed = true
          save('star', true)
          set(t('⭐ Star badge unlocked!|⭐ நட்சத்திரம் கிடைத்தது!'))
        },
        adBreakDone: () => {
          clearTimeout(timeout)
          if (!viewed) set(missing)
        },
      })
    } catch {
      clearTimeout(timeout)
      set(missing)
    }
  }
  return read('star', false) ? (
    <b>⭐</b>
  ) : (
    <button className="option" onClick={offer}>
      {t('Optional: watch an ad for a star badge|விருப்பம்: நட்சத்திரத்திற்கு விளம்பரம் பார்')}
    </button>
  )
}
