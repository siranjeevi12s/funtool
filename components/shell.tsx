'use client'
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import Link from 'next/link'
import { Gamepad2, Search, Moon, Sun, ChevronDown, Volume2, VolumeX, Menu, X } from 'lucide-react'
import { activities, categories, legal, tr, Config } from '../lib/catalog'
import { Consent } from './ads'
export function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem('fv:' + key) ?? 'null') ?? fallback
  } catch {
    return fallback
  }
}
export function save(key: string, v: unknown) {
  try {
    localStorage.setItem('fv:' + key, JSON.stringify(v))
  } catch {}
}
const Context = createContext({
  ta: false,
  t: (s: string) => tr(s, false),
  ready: false,
  sound: false,
  config: {} as Config,
})
export const useApp = () => useContext(Context)
export function Shell({ children, config }: { children: ReactNode; config: Config }) {
  const [prefs, set] = useState({ dark: false, ta: false, sound: false })
  const [ready, loaded] = useState(false),
    [menu, toggle] = useState(false),
    [query, search] = useState(''),
    [privacy, open] = useState(false)
  const { ta, dark, sound } = prefs,
    t = (s: string) => tr(s, ta)
  useEffect(() => {
    set(read('prefs', prefs))
    loaded(true)
  }, [])
  useEffect(() => {
    if (ready) {
      save('prefs', prefs)
      document.documentElement.classList.toggle('dark', dark)
      document.documentElement.lang = ta ? 'ta' : 'en'
    }
  }, [prefs, ready])
  const match = activities.filter(
    (a) =>
      !config.disabled?.includes(a.id) &&
      (a.title + ' ' + a.desc + ' ' + categories[a.group])
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  )
  const logo = (
    <Link href="/" className="logo">
      <Gamepad2 size={37} strokeWidth={2.6} />
      Fun<span>Verse</span>
    </Link>
  )
  const links = categories.map((c, i) => (
    <Link key={i} href={'/#group' + i} onClick={() => toggle(false)}>
      {t(c)}
    </Link>
  ))
  return (
    <Context.Provider value={{ ta, t, ready, sound, config }}>
      <header
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            toggle(false)
            search('')
          }
        }}
      >
        <div className="wrap bar">
          {logo}
          <nav>
            <Link href="/">{t('Home|முகப்பு')}</Link>
            {links[0]}
            {links[3]}
          </nav>
          <div className="relative">
            <button
              className="cats"
              aria-label={t('Categories|பிரிவுகள்')}
              aria-expanded={menu}
              onClick={() => toggle(!menu)}
            >
              <span className="desktop">
                {t('Categories|பிரிவுகள்')} <ChevronDown size={16} />
              </span>
              <Menu className="mobile" />
            </button>
            {menu && <div className="popup">{links}</div>}
          </div>
          <div className="search">
            <Search size={19} />
            <input
              aria-label="Search activities"
              placeholder={t('Search activities...|தேடு...')}
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            {query && (
              <>
                <button aria-label="Clear search" onClick={() => search('')}>
                  <X size={16} />
                </button>
                <div className="popup">
                  {match.map((a) => (
                    <Link key={a.slug} onClick={() => search('')} href={'/' + a.slug}>
                      {t(a.title)}
                    </Link>
                  ))}
                  {!match.length && t('No activities found|எதுவும் இல்லை')}
                </div>
              </>
            )}
          </div>
          <button onClick={() => set({ ...prefs, ta: !ta })}>{ta ? 'EN' : 'தமிழ்'}</button>
          <button
            aria-label="Toggle sound"
            aria-pressed={sound}
            onClick={() => set({ ...prefs, sound: !sound })}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            className="theme"
            aria-label="Toggle theme"
            onClick={() => set({ ...prefs, dark: !dark })}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>
      {children}
      <footer>
        <div className="wrap space-y-5">
          {logo}
          <div className="flex flex-wrap gap-5">{links}</div>
          <div className="flex flex-wrap gap-4 capitalize">
            {Object.keys(legal).map((l, i) => (
              <Link href={'/' + l} key={l}>
                {t(
                  [
                    'About us|அறிமுகம்',
                    'Privacy policy|தனியுரிமை',
                    'Terms and conditions|விதிகள்',
                    'Cookie policy|குக்கீ',
                    'Contact us|தொடர்பு',
                    'Entertainment disclaimer|பொறுப்புத் துறப்பு',
                  ][i],
                )}
              </Link>
            ))}
            <button onClick={() => open(true)}>{t('Privacy choices|தனியுரிமை அமைப்பு')}</button>
          </div>
          {process.env.NEXT_PUBLIC_CONTACT_EMAIL}
        </div>
      </footer>
      <Consent open={privacy} close={() => open(false)} />
    </Context.Provider>
  )
}
