'use client'
import { tamilFAQ } from '../lib/tamil'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useState, useEffect, useRef, ComponentType } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import { Trophy, ArrowRight, Share2, Download, Copy, RotateCcw } from 'lucide-react'
import { Activity, activities, categories } from '../lib/catalog'
import { today, streak } from '../lib/logic'
import { Progress, Props, Result } from '../games/shared'
import { useApp, save, read } from './shell'
import { Art, Card } from './home'
import { Ad, track, gameBreak, Reward } from './ads'
const quiz = dynamic(() => import('../games/quiz').then((m) => m.Quiz)),
  names = dynamic(() => import('../games/quiz').then((m) => m.Names))
const games: ComponentType<Props>[] = [
  dynamic(() => import('../games/speed').then((m) => m.Reaction)),
  names,
  dynamic(() => import('../games/memory')),
  quiz,
  dynamic(() => import('../games/speed').then((m) => m.Typing)),
  quiz,
  names,
  quiz,
  dynamic(() => import('../games/wheel')),
  quiz,
]
type Entry = { score: number; unit: string; date: string }
function Leaderboard({ entries }: { entries: Entry[] }) {
  const { t } = useApp()
  if (!entries.length) return null
  return (
    <div className="stack">
      <h3>🏆 {t('Personal bests|சிறந்த மதிப்பெண்கள்')}</h3>
      {entries.map((item, i) => (
        <div className="row" key={i}>
          <b>
            #{i + 1} • {item.score} {item.unit}
          </b>
          {item.date}
        </div>
      ))}
    </div>
  )
}
export function ActivityPage({ a }: { a: Activity }) {
  const { t, ta, ready, sound, config } = useApp()
  const [phase, set] = useState('intro'),
    [result, update] = useState<Result>(),
    [entries, rank] = useState<Entry[]>([])
  const done = useRef(false),
    audio = useRef<AudioContext | null>(null)
  const Game = games[a.id],
    key = 'best' + a.id
  useEffect(() => {
    rank(read(key, []))
    return () => {
      audio.current?.close()
    }
  }, [key])
  function play() {
    if (sound && window.AudioContext && !audio.current) audio.current = new AudioContext()
    done.current = false
    save('recent', [a.id, ...read<number[]>('recent', []).filter((i) => i !== a.id)].slice(0, 10))
    track('activity_start', a.slug)
    set('play')
  }
  function finish(r: Result) {
    if (done.current) return
    done.current = true
    if (a.id === 9) {
      const day = today(),
        last = read('last', 0)
      const count = streak(last, read('streak', 0), day)
      if (day > last) {
        save('streak', count)
        save('last', day)
      }
      r.detail += ' • 🔥 ' + count
    }
    if (r.score !== undefined) {
      const list = [
        ...entries,
        { score: r.score, unit: r.unit || '', date: new Date().toLocaleDateString() },
      ]
        .sort((x, y) => (a.id === 0 ? x.score - y.score : y.score - x.score))
        .slice(0, 5)
      rank(list)
      save(key, list)
    }
    if (sound && audio.current) {
      const ctx = audio.current,
        osc = ctx.createOscillator(),
        gain = ctx.createGain()
      gain.gain.value = 0.06
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25)
      osc.frequency.value = 660
      osc.connect(gain).connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.26)
    }
    update(r)
    set('result')
    track('activity_complete', a.slug)
  }
  const next = [...activities.slice(a.id + 1), ...activities.slice(0, a.id)]
    .filter((x) => !config.disabled?.includes(x.id))
    .slice(0, 2)
  if (config.disabled?.includes(a.id))
    return <main className="game">{t('Activity unavailable|தற்போது கிடைக்கவில்லை')}</main>
  return (
    <MotionConfig reducedMotion="user">
      <main className="game">
        <Link className="accent" href="/">
          ← {t('All activities|அனைத்தும்')}
        </Link>
        <h1>{t(a.title)}</h1>
        <motion.div key={phase} initial={{ y: 5 }} animate={{ y: 0 }} className="panel stack">
          {phase === 'intro' ? (
            <>
              <Art id={a.id} />
              <small>
                {t(categories[a.group])} • {a.min} {t('min|நிமி')}
              </small>
              <h2>{t(a.desc)}</h2>
              <p>{t(a.instructions)}</p>
              <button className="btn" disabled={!ready} onClick={play}>
                {t('Start|தொடங்கு')} <ArrowRight />
              </button>
            </>
          ) : phase === 'play' ? (
            <>
              <Game id={a.id} finish={finish} />
              <button
                className="accent"
                onClick={() => {
                  track('activity_exit', a.slug)
                  set('intro')
                }}
              >
                {t('Exit activity|வெளியேறு')}
              </button>
            </>
          ) : (
            result && (
              <>
                <motion.h2
                  role="status"
                  className="accent break-words"
                  initial={{ scale: 0.92 }}
                  animate={{ scale: 1 }}
                >
                  {result.title}
                </motion.h2>
                {result.percent !== undefined && <Progress value={result.percent} />}
                <p className="break-words">{result.detail}</p>
                {result.review?.map((s, i) => (
                  <p key={i}>{s}</p>
                ))}
                <b>
                  <Trophy className="inline accent" /> {t('Badge earned|பதக்கம்')}:{' '}
                  {t(
                    read<number[]>('recent', []).length >= 5
                      ? 'Explorer|ஆராய்பவர்'
                      : 'First steps|முதல் அடி',
                  )}
                </b>
                <Share result={result} a={a} />
                {[0, 2, 3].includes(a.id) && <Reward />}
                <button
                  className="btn"
                  onClick={() => {
                    if (
                      config.ads !== false &&
                      config.placements?.includes('games') !== false &&
                      [0, 2, 3].includes(a.id)
                    )
                      gameBreak(play)
                    else play()
                  }}
                >
                  <RotateCcw size={18} />
                  {t('Play again|மீண்டும் விளையாடு')}
                </button>
              </>
            )
          )}
          {phase !== 'play' && <Leaderboard entries={entries} />}
        </motion.div>
        {phase !== 'play' && (
          <>
            <details className="panel" open>
              <summary className="cursor-pointer font-bold">{ta ? tamilFAQ[a.id][0] : a.q}</summary>
              <p className="mt-3">{ta ? tamilFAQ[a.id][1] : a.a}</p>
            </details>
            <Ad slot="banner" />
            <h2>{t('Try next|அடுத்தது')}</h2>
            <div className="grid grid-cols-2 gap-4 mt-4">
              {next.map((x) => (
                <Card key={x.id} a={x} />
              ))}
            </div>
          </>
        )}
      </main>
    </MotionConfig>
  )
}
function Share({ result, a }: { result: Result; a: Activity }) {
  const { t } = useApp(),
    [notice, set] = useState('')
  const url = location.origin + '/' + a.slug
  const text =
    'FunVerse • ' +
    t(a.title) +
    (a.id === 8 ? '' : ' • ' + result.title) +
    ' — ' +
    t('Your turn!|உன் முறை!')
  async function copy(s: string) {
    try {
      await navigator.clipboard.writeText(s)
      set(t('Copied!|நகலெடுக்கப்பட்டது'))
    } catch {
      set(s)
    }
  }
  function download() {
    const c = document.createElement('canvas')
    c.width = 1080
    c.height = 700
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#372075'
    ctx.fillRect(0, 0, 1080, 700)
    ctx.textAlign = 'center'
    ;['★ FunVerse', t(a.title), result.title, result.detail, url].forEach((s, i) => {
      ctx.font = 'bold ' + [48, 48, 88, 32, 31][i] + 'px sans-serif'
      ctx.fillStyle = i === 2 ? '#ffda60' : 'white'
      ctx.fillText(s, 540, [100, 220, 355, 470, 620][i], 980)
    })
    const l = document.createElement('a')
    l.href = c.toDataURL()
    l.download = 'FunVerse.png'
    l.click()
  }
  return (
    <div className="actions">
      <button
        className="btn alt"
        onClick={async () => {
          if (!navigator.share) return copy(text + ' ' + url)
          try {
            await navigator.share({ text, url })
          } catch {}
        }}
      >
        <Share2 size={16} />
        {t('Challenge a friend|சவால் விடு')}
      </button>
      <a
        className="btn alt"
        target="_blank"
        rel="noopener noreferrer"
        href={'https://wa.me/?text=' + encodeURIComponent(text + ' ' + url)}
      >
        WhatsApp
      </a>
      <button className="btn alt" onClick={() => copy(text + ' ' + url)}>
        <Copy size={16} />
        {t('Copy result link|நகலெடு')}
      </button>
      <button className="btn alt" onClick={download}>
        <Download size={16} />
        {t('Download card|பதிவிறக்கு')}
      </button>
      <span role="status" className="break-all">
        {notice}
      </span>
    </div>
  )
}
