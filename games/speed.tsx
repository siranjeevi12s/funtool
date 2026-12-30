import { useEffect, useState, useRef } from 'react'
import { average, typing } from '../lib/logic'
import { Props, Progress, useTimer, Selector } from './shared'
import { useApp } from '../components/shell'
export function Reaction({ finish }: Props) {
  const { t } = useApp()
  const [times, set] = useState<number[]>([]),
    [phase, go] = useState('wait')
  const start = useRef(0)
  useEffect(() => {
    if (phase !== 'wait') return
    const timer = setTimeout(
      () => {
        go('tap')
      },
      1200 + Math.random() * 3000,
    )
    return () => clearTimeout(timer)
  }, [phase])
  useEffect(() => {
    if (phase === 'tap') start.current = performance.now()
  }, [phase])
  function tap() {
    if (phase === 'wait') return go('early')
    if (phase !== 'tap') return go('wait')
    const next = [...times, Math.max(1, Math.round(performance.now() - start.current))]
    if (next.length === 5)
      return finish({
        title: average(next) + ' ms ' + t('average|சராசரி'),
        score: Math.min(...next),
        unit: 'ms',
        detail: t('Fastest|வேகமானது') + ' ' + Math.min(...next) + ' ms • ' + next.join(' / '),
      })
    set(next)
    go('wait')
  }
  return (
    <div className="stack">
      <b>
        {times.length + 1} / 5 • {times.join(' · ')}
      </b>
      <Progress value={times.length * 20} />
      <button
        onKeyDown={(e) => {
          if (e.repeat) e.preventDefault()
        }}
        onClick={tap}
        className={'board touch-manipulation ' + (phase === 'tap' ? 'good' : 'warn')}
      >
        {phase === 'tap'
          ? t('Tap now!|இப்போது தொடு!')
          : phase === 'early'
            ? t('Too soon! Tap to retry|மிக விரைவு! மீண்டும் தொடு')
            : t('Wait for green…|பச்சைக்குக் காத்திரு…')}
      </button>
    </div>
  )
}
const passages = [
  'Beneath the old bridge a narrow river curled past the village. Small boats drifted by in the morning light.',
  'A quiet train rolled along the coast as the sky turned pink. We counted fishing boats from the window.',
  'The little shop sold tea and fresh bread. At noon the owner carried a wooden chair into the shade.',
  'Every new skill begins with a single step. Try to find a steady rhythm and let the speed follow.',
]
export function Typing({ finish }: Props) {
  const { t } = useApp()
  const [seconds, mode] = useState(0),
    [value, set] = useState(''),
    [running, start] = useState(false)
  const [prompt] = useState(() =>
    (passages[Math.floor(Math.random() * passages.length)] + ' ').repeat(24),
  )
  const left = useTimer(seconds, running)
  useEffect(() => {
    if (running && left === 0) {
      const { wpm, accuracy, errors } = typing(prompt, value, seconds)
      finish({
        title: wpm + ' WPM',
        score: wpm,
        unit: 'WPM',
        percent: accuracy,
        detail:
          seconds +
          's • ' +
          accuracy +
          '% ' +
          t('accuracy|துல்லியம்') +
          ' • ' +
          errors +
          ' ' +
          t('errors|பிழைகள்') +
          ' • ' +
          value.length +
          ' ' +
          t('characters|எழுத்துகள்'),
      })
    }
  }, [left, running])
  if (!seconds)
    return <Selector items={['15s', '30s', '60s']} choose={(i) => mode([15, 30, 60][i])} />
  const offset = Math.max(value.length - 25, 0)
  return (
    <div className="stack">
      <b>{running ? left : seconds}s</b>
      <Progress value={((running ? left : seconds) / seconds) * 100} />
      <div className="font-mono text-xl whitespace-pre-wrap">
        {prompt
          .slice(offset, offset + 130)
          .split('')
          .map((c, i) => {
            const j = offset + i
            return (
              <span
                key={j}
                className={
                  j === value.length
                    ? 'underline accent'
                    : j >= value.length
                      ? ''
                      : value[j] === c
                        ? 'good'
                        : 'warn'
                }
              >
                {c}
              </span>
            )
          })}
      </div>
      <input
        autoFocus
        className="field"
        aria-label="Type the passage"
        placeholder={t('Type here…|இங்கே தட்டச்சு செய்')}
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        onPaste={(e) => e.preventDefault()}
        onDrop={(e) => e.preventDefault()}
        value={value}
        onChange={(e) => {
          if (e.target.value) start(true)
          set(e.target.value)
        }}
      />
    </div>
  )
}
