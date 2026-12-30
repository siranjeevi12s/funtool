import { useState, useEffect } from 'react'
import { useApp, read } from '../components/shell'
import { Props, Progress, Selector, useTimer } from './shared'
import { compatibility, puzzle, shuffle, today } from '../lib/logic'
import { movies, friends, personality } from './questions'
export function Names(props: Props) {
  const { t } = useApp()
  const [names, set] = useState('')
  if (names) return <Quiz {...props} names={names} />
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget),
          a = String(data.get('first')).trim(),
          b = String(data.get('second')).trim()
        if (!a || !b) return
        if (props.id === 6) return set(a + ' & ' + b)
        const percent = compatibility(a, b)
        props.finish({
          title: percent + '%',
          percent,
          detail:
            a +
            ' & ' +
            b +
            ' • ' +
            t(
              percent >= 75
                ? 'Fireworks! You might even agree on pizza toppings.|பீட்சா தேர்விலும் ஒரே விருப்பம்!'
                : 'Different playlists, great duet. Swap a favourite song!|உங்கள் விருப்பப் பாடல்களைப் பகிருங்கள்!',
            ) +
            ' ' +
            t('For entertainment only.|பொழுதுபோக்கிற்கு மட்டும்.'),
        })
      }}
    >
      {['first', 'second'].map((key, i) => (
        <label key={key}>
          {t(i ? 'Second name|இரண்டாம் பெயர்' : 'First name|முதல் பெயர்')}
          <input className="field" required pattern=".*\S.*" name={key} maxLength={36} />
        </label>
      ))}
      <button className="btn">{t(props.id === 6 ? 'Next|அடுத்து' : 'Calculate|கணக்கிடு')}</button>
    </form>
  )
}
function brain(code: number) {
  const x = 5 + Math.floor(Math.random() * 8)
  return [
    [
      x + ' × 4 − 3',
      String(x * 4 - 3),
      String(x * 4 + 3),
      String(x * 4 - 2),
      '',
      x + ' × 4 = ' + x * 4,
    ],
    ['How many 8s? 80868890|எத்தனை 8? 80868890', '4', '3', '5', '', '8 • 0 • 8 • 6 • 8 • 8 • 9 • 0'],
    ['3, 6, 12, 24, ?', '48', '36', '30', '', '× 2'],
    [
      'Opening code?|முதல் குறியீடு?',
      String(code),
      String(code + 11),
      String(code - 12),
      '',
      'Code: ' + code,
    ],
  ]
}
export function Quiz(props: Props & { names?: string }) {
  const { id } = props,
    { t, config } = useApp()
  const [group, set] = useState(id === 3 || id === 7 ? -1 : 0),
    [limit, time] = useState(0)
  const [code] = useState(() => 110 + Math.floor(Math.random() * 870)),
    [memorized, hide] = useState(false)
  const [questions] = useState(() => brain(code))
  const date = new Date().toISOString().slice(0, 10)
  if (id === 9 && read('last', 0) >= today())
    return (
      <div className="stack">
        <h3>{t('Already solved today!|இன்று முடித்துவிட்டீர்கள்!')}</h3>
        <p>{t('Next puzzle at midnight UTC.|அடுத்த புதிர் UTC நள்ளிரவில்.')}</p>
        <button
          className="btn"
          onClick={() =>
            props.finish({ title: '✓ ' + date, detail: t('Already counted|ஏற்கனவே கணக்கிடப்பட்டது') })
          }
        >
          {t('View results|முடிவு')}
        </button>
      </div>
    )
  if (group < 0)
    return (
      <Selector
        items={
          id === 3
            ? ['Tamil', 'Bollywood', 'Hollywood']
            : ['Social style|சமூக பாணி', 'Adventure style|சாகச பாணி']
        }
        choose={set}
      />
    )
  if (id === 3 && !limit)
    return (
      <Selector
        items={['Easy • 20s|எளிது • 20s', 'Hard • 8s|கடினம் • 8s']}
        choose={(i) => time(i ? 8 : 20)}
      />
    )
  if (id === 5 && !memorized)
    return (
      <div className="stack">
        <h2>
          {t('Remember this code|இதை நினைவில் கொள்')} • {code}
        </h2>
        <button className="btn" onClick={() => hide(true)}>
          {t('Ready|தயார்')}
        </button>
      </div>
    )
  const rows =
    id === 9
      ? [config.daily?.[date] || puzzle(today())]
      : config.questions?.[id + '-' + group] ||
        (id === 3 ? movies[group] : id === 5 ? questions : id === 6 ? friends : personality[group])
  return <Round {...props} rows={rows} group={group} seconds={limit} />
}
function Round({
  id,
  finish,
  rows,
  group,
  seconds,
  names,
}: Props & { names?: string; rows: string[][]; group: number; seconds: number }) {
  const { t } = useApp()
  const [index, next] = useState(0),
    [points, add] = useState(0),
    [best, record] = useState(0),
    [run, streak] = useState(0),
    [feedback, show] = useState(''),
    [help, hint] = useState(false),
    [review, log] = useState<string[]>([])
  const [started] = useState(() => performance.now())
  const [orders] = useState(() => rows.map(() => shuffle([0, 1, 2])))
  const [q, ...answers] = rows[index],
    total = rows.length
  const left = useTimer(seconds, !!seconds && !feedback, index)
  const choice = id === 6 || id === 7
  function answer(i: number) {
    if (feedback) return
    const right = i === 0
    const sum = points + (id === 6 ? 2 - i : Number(right))
    const chain = right ? run + 1 : 0,
      high = Math.max(chain, best)
    if (id === 9 && !right) {
      hint(true)
      show(t('Try again|மீண்டும் முயற்சி'))
      return
    }
    if (!choice && !right)
      log([...review, t(q) + ' → ' + t(answers[0]) + ' ' + t(answers[4] || '')])
    add(sum)
    record(high)
    streak(chain)
    if (choice) {
      if (index + 1 === total) complete(sum)
      else next(index + 1)
    } else show((right ? '✓ ' : t('Answer: |விடை: ')) + t(answers[0]) + ' ' + t(answers[4] || ''))
  }
  useEffect(() => {
    if (seconds && left === 0 && !feedback) answer(-1)
  }, [left])
  function complete(sum: number) {
    const percent = Math.round((100 * sum) / (id === 6 ? total * 2 : total))
    if (id === 6)
      return finish({
        title:
          percent + '% • ' + t(percent >= 75 ? 'Besties|சிறந்த நண்பர்கள்' : 'Growing duo|வளரும் நட்பு'),
        percent,
        detail:
          names +
          ' • ' +
          t(
            percent >= 75
              ? 'You speak fluent inside jokes!|ஒரே அலைவரிசை!'
              : 'Plan a shared adventure this week.|இந்த வாரம் சேர்ந்து பயணியுங்கள்.',
          ),
      })
    if (id === 7) {
      const labels = group
        ? ['Explorer|ஆராய்பவர்', 'Planner|திட்டமிடுபவர்']
        : ['Connector|இணைப்பவர்', 'Observer|கவனிப்பவர்']
      return finish({
        title: t(sum * 2 === total ? 'Balanced blend|சமநிலை' : labels[Number(sum * 2 < total)]),
        detail:
          labels.map((s, i) => t(s) + ' ' + (i ? total - sum : sum)).join(' • ') +
          ' — ' +
          t(
            sum * 2 === total
              ? 'You adapt to the moment.|சூழலுக்கு ஏற்ப மாறுவீர்கள்.'
              : sum * 2 > total
                ? 'You bring energy to new experiences.|புதிய அனுபவங்களுக்கு ஆற்றல் தருவீர்கள்.'
                : 'You notice details others miss.|மற்றவர் தவறும் நுணுக்கங்களை கவனிப்பீர்கள்.',
          ),
      })
    }
    if (id === 9)
      return finish({
        title: t('Puzzle solved!|புதிர் முடிந்தது!'),
        detail: t(answers[4]),
        percent: 100,
      })
    if (id === 5) {
      const elapsed = Math.round((performance.now() - started) / 1000)
      const score = Math.round(percent * (0.8 + 0.2 * Math.max(0, 1 - elapsed / 90)))
      return finish({
        title: t('Playful age|விளையாட்டு வயது') + ' ' + (80 - Math.round(0.62 * score)),
        score,
        percent,
        review,
        detail:
          percent +
          '% • ' +
          elapsed +
          's • ' +
          score +
          '/100 ' +
          t('Game score only. Not medical or scientific.|விளையாட்டு மட்டும். மருத்துவ மதிப்பீடு அல்ல.'),
      })
    }
    finish({
      title: sum + ' / ' + total,
      score: sum,
      percent,
      review,
      detail: t('Best streak|சிறந்த தொடர்') + ' ' + best,
    })
  }
  return (
    <div className="stack">
      <div className="row">
        <b>
          {index + 1} / {total}
        </b>
        {id === 3 && (
          <b>
            🔥 {run} • {left}s
          </b>
        )}
      </div>
      <Progress value={(100 * (index + 1)) / total} />
      {id === 7 && (
        <p>
          {t(
            'Each choice votes for the corresponding style, in order: |ஒவ்வொரு தேர்வும் வரிசைப்படி ஒரு வாக்கு: ',
          )}
          {t(
            group
              ? 'Explorer / Planner|ஆராய்பவர் / திட்டமிடுபவர்'
              : 'Connector / Observer|இணைப்பவர் / கவனிப்பவர்',
          )}
        </p>
      )}
      <h2 className={id === 3 ? 'text-center text-5xl' : ''}>{t(q)}</h2>
      {answers[3] && (
        <button className="accent" onClick={() => hint(true)}>
          {help ? t(answers[3]) : t('Show hint|குறிப்பு')}
        </button>
      )}
      {!feedback ? (
        (choice ? (id === 6 ? [0, 1, 2] : [0, 1]) : orders[index]).map((i) => (
          <button key={index + '-' + i} className="option" onClick={() => answer(i)}>
            {t(answers[i])}
          </button>
        ))
      ) : (
        <>
          <b role="status">{feedback}</b>
          <button
            className="btn"
            onClick={() => {
              if (id === 9 && !points) return show('')
              if (index + 1 === total) return complete(points)
              next(index + 1)
              show('')
              hint(false)
            }}
          >
            {t('Continue|தொடரவும்')}
          </button>
        </>
      )}
    </div>
  )
}
