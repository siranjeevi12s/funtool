import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Trash2 } from 'lucide-react'
import { Props } from './shared'
import { useApp, read, save } from '../components/shell'
const presets = [
  ['Food|உணவு', 'Pizza|பீட்சா', 'Dosa|தோசை', 'Rice|சாதம்', 'Pasta|பாஸ்தா'],
  ['Travel|பயணம்', 'Beach|கடல்', 'Hills|மலை', 'City|நகரம்'],
  ['Games|விளையாட்டு', 'Chess|சதுரங்கம்', 'Cards|சீட்டு', 'Cricket|கிரிக்கெட்'],
  ['Daily|தினசரி', 'Walk|நடை', 'Read|படி', 'Rest|ஓய்வு'],
]
export default function Wheel({ finish }: Props) {
  const { t } = useApp()
  const [options, set] = useState<string[]>(() => read('wheel', presets[0].slice(1).map(t))),
    [winner, pick] = useState(-1)
  const n = options.length,
    step = 360 / n,
    reduce = useReducedMotion()
  useEffect(() => save('wheel', options), [options])
  const colors = [
    '#5522b8',
    '#a32362',
    '#006579',
    '#92410b',
    '#263faf',
    '#01735b',
    '#843693',
    '#374056',
  ]
  return (
    <fieldset className="stack" disabled={winner >= 0}>
      <div className="actions">
        {presets.map(([name, ...items]) => (
          <button className="option" key={name} onClick={() => set(items.map(t))}>
            {t(name)}
          </button>
        ))}
      </div>
      <div className="relative mx-auto w-full max-w-xs pt-3">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 z-10 text-3xl">▼</div>
        <motion.div
          className="rounded-full aspect-square relative overflow-hidden"
          style={{
            background:
              'conic-gradient(' +
              options
                .map((_, i) => colors[i] + ' ' + i * step + 'deg ' + (i + 1) * step + 'deg')
                .join(',') +
              ')',
          }}
          animate={{ rotate: winner < 0 ? 0 : 1800 - (winner + 0.5) * step }}
          transition={{ duration: reduce ? 0.1 : 3, ease: 'easeOut' }}
          onAnimationComplete={() => {
            if (winner >= 0)
              finish({
                title: options[winner],
                detail: t('The wheel has spoken!|சக்கரத்தின் முடிவு!'),
              })
          }}
        >
          {options.map((s, i) => (
            <b
              className="absolute top-1/2 left-1/2 w-[48%] pl-[10%] origin-left text-white text-center truncate text-sm"
              key={i}
              style={{ transform: 'rotate(' + ((i + 0.5) * step - 90) + 'deg) translateY(-50%)' }}
            >
              {s}
            </b>
          ))}
        </motion.div>
      </div>
      <button
        className="btn"
        disabled={options.some((s) => !s.trim())}
        onClick={() => pick(Math.floor(Math.random() * n))}
      >
        {t('Spin|சுழற்று')}
      </button>
      {options.map((s, i) => (
        <div className="flex gap-2" key={i}>
          <input
            className="field"
            aria-label={'Choice ' + (i + 1)}
            maxLength={32}
            value={s}
            onChange={(e) => set(options.map((v, j) => (i === j ? e.target.value : v)))}
          />
          <button
            aria-label={'Delete ' + (i + 1)}
            disabled={n <= 2}
            onClick={() => set(options.filter((_, j) => i !== j))}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      {n < 8 && (
        <button className="option" onClick={() => set([...options, ''])}>
          + {t('Add choice|விருப்பம் சேர்')}
        </button>
      )}
    </fieldset>
  )
}
