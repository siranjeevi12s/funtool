'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import {
  Zap,
  Heart,
  Brain,
  Clapperboard,
  Keyboard,
  Lightbulb,
  Users,
  Sparkles,
  Disc3,
  Puzzle,
  ArrowRight,
  Shuffle,
  Play,
  Flame,
  CalendarDays,
  Clock3,
  Trophy,
  ChevronRight,
  Gamepad2,
  Compass,
} from 'lucide-react'
import { Activity, activities, categories } from '../lib/catalog'
import { read, useApp } from './shell'
import { Ad } from './ads'
import { today } from '../lib/logic'
const icons = [Zap, Heart, Brain, Clapperboard, Keyboard, Lightbulb, Users, Sparkles, Disc3, Puzzle]
const colors = [
  '#ffbe21',
  '#ff4879',
  '#9460ff',
  '#408aff',
  '#0ec8b6',
  '#f68937',
  '#ec56ae',
  '#875aff',
  '#1fc1ef',
  '#824def',
]
export function Art({ id }: { id: number }) {
  const Icon = icons[id]
  return (
    <div className="art" style={{ backgroundColor: colors[id] + '42', color: colors[id] }}>
      <i />
      <i />
      <i />
      <i />
      <Icon size={82} strokeWidth={1.9} fill={id < 2 ? 'currentColor' : 'white'} />
    </div>
  )
}
export function Card({ a }: { a: Activity }) {
  const { t } = useApp()
  return (
    <Link className="card" href={'/' + a.slug}>
      <Art id={a.id} />
      <div className="p-5 flex flex-col grow gap-2">
        <small>{t(categories[a.group])}</small>
        <h3>{t(a.title)}</h3>
        <p className="grow">{t(a.desc)}</p>
        <div className="flex items-center gap-2 text-sm mt-2">
          <Clock3 size={15} />
          {a.min} {t('min|நிமி')}{' '}
          {a.difficulty > 0 &&
            ' · ' + t(['', 'Easy|எளிது', 'Medium|நடுத்தரம்', 'Hard|கடினம்'][a.difficulty])}
        </div>
        <b className="accent flex gap-2 items-center mt-2">
          {t('Play Now|விளையாடு')} <ArrowRight size={17} />
        </b>
      </div>
    </Link>
  )
}
export function Home() {
  const { t, ready, config } = useApp(),
    router = useRouter()
  const [recent, set] = useState<number[]>([]),
    [day, date] = useState(0),
    [count, streak] = useState(0),
    [all, show] = useState(false)
  useEffect(() => {
    date(today())
    set(read('recent', []))
    if (read('last', 0) >= today() - 1) streak(read('streak', 0))
  }, [])
  const enabled = (n: number) => !config.disabled?.includes(n)
  const active = activities.filter((a) => enabled(a.id))
  function section(id: string, title: string, Icon: typeof Zap, list: number[], toggle = false) {
    const ids = list.filter(enabled)
    if (!ids.length) return null
    return (
      <section id={id} key={id}>
        <div className="heading">
          <Icon className={id === 'trending' ? 'fire' : 'accent'} />
          <h2>{t(title)}</h2>
          {toggle && (
            <button className="ml-auto accent flex items-center gap-1" onClick={() => show(!all)}>
              {t(all ? 'Show less|சுருக்கு' : 'View all|அனைத்தும்')}
              <ChevronRight size={17} />
            </button>
          )}
        </div>
        <div className="cards">
          {ids.map((i) => (
            <Card key={i} a={activities[i]} />
          ))}
        </div>
      </section>
    )
  }
  const week = [0, 2, 4][Math.floor((day + 3) / 7) % 3]
  return (
    <main className="wrap">
      <div className="hero">
        <div className="copy">
          <div className="pill">
            <Sparkles size={16} fill="currentColor" />
            {t('Free to play • No sign-up|இலவசம் • பதிவு தேவையில்லை')}
          </div>
          <h1>
            {t('Discover. Play.|தேடு. விளையாடு.')}
            <br />
            <span>{t('Challenge Yourself.|உன்னைச் சோதி.')}</span>
          </h1>
          <p>
            {t(
              'Quick games, brain teasers, and fun quizzes. All in one place.|விளையாட்டுகள், புதிர்கள், வினாடி வினா ஒரே இடத்தில்.',
            )}
          </p>
          <div className="flex gap-3 flex-wrap">
            <Link href="#trending" className="btn">
              <Play fill="currentColor" size={18} />
              {t('Start Playing|தொடங்கு')}
            </Link>
            <button
              className="btn alt"
              disabled={!active.length}
              onClick={() =>
                router.push('/' + active[Math.floor(Math.random() * active.length)].slug)
              }
            >
              <Shuffle size={19} />
              {t('Surprise Me|ஏதாவது ஒன்று')}
            </button>
          </div>
        </div>
        <img src="/play.svg" alt="" fetchPriority="high" />
      </div>
      {enabled(9) && (
        <div className="daily">
          <span className="calendar">
            <CalendarDays />
          </span>
          <div>
            <h2 className="!text-[22px]">{t('Daily Challenge|தினசரி சவால்')}</h2>
            <p>
              {t(
                'Solve today’s brain puzzle and keep your streak alive!|தினமும் புதிர் விடுவித்து தொடரை நீட்டிக்கவும்!',
              )}
            </p>
          </div>
          <span className="streak">
            <Flame fill="#ffb12d" color="#ffb12d" />
            {count} {t('day streak|நாட்கள்')}
          </span>
          <Link className="btn" href="/daily-puzzle">
            {t('Play Daily|விளையாடு')}
            <ArrowRight size={18} />
          </Link>
        </div>
      )}
      {section(
        'trending',
        'Trending Now|பிரபலமானவை',
        Flame,
        all ? activities.map((a) => a.id) : [0, 1, 2, 3],
        true,
      )}
      <Ad slot="feed" />
      {section('group1', 'Popular Brain Challenges|மூளை சவால்கள்', Brain, [4, 5, 9, 2])}
      {section('group2', categories[2], Heart, [6, 1])}
      {section('group0', categories[0], Gamepad2, [3, 0])}
      {section('group3', 'Personality Quizzes|ஆளுமை வினாடி வினா', Sparkles, [7])}
      {section('group4', categories[4], Disc3, [8])}
      {ready &&
        section('recent', 'Recently Played|சமீபத்தில் விளையாடியது', Clock3, recent.slice(0, 4))}
      {section(
        'recommend',
        'Recommended for You|பரிந்துரைகள்',
        Compass,
        active
          .sort((a, b) => Number(recent.includes(a.id)) - Number(recent.includes(b.id)))
          .slice(0, 4)
          .map((a) => a.id),
      )}
      {enabled(week) && (
        <Link href={'/' + activities[week].slug} className="daily">
          <Trophy />
          {t('Weekly challenge • Beat your best in |வார சவால் • சாதனையை முறியடி ')}
          {t(activities[week].title)} <ArrowRight />
        </Link>
      )}
      <Ad slot="banner" />
    </main>
  )
}
