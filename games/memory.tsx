import { useState, useEffect } from 'react'
import { useApp } from '../components/shell'
import { shuffle } from '../lib/logic'
import { Props, Progress } from './shared'
export default function Memory({ finish }: Props) {
  const { t } = useApp()
  const [level, next] = useState(1),
    [pattern, set] = useState<number[]>([]),
    [chosen, pick] = useState<number[]>([]),
    [visible, show] = useState(true)
  const side = Math.min(6, 3 + Math.floor((level - 1) / 3))
  const cells = Array.from({ length: side ** 2 }, (_, i) => i)
  useEffect(() => {
    set(shuffle(cells).slice(0, level + 2))
    const timeout = setTimeout(() => show(false), 1700 + level * 200)
    return () => clearTimeout(timeout)
  }, [level])
  function select(i: number) {
    if (!pattern.includes(i) || (chosen.length + 1 === pattern.length && level === 12)) {
      const score = pattern.includes(i) ? 12 : level - 1
      return finish({
        title: t('Levels completed: |முடித்த நிலைகள்: ') + score,
        score,
        detail:
          t('Tiles found this round: |இந்தச் சுற்றில் கண்டவை: ') +
          (score === 12 ? pattern.length : chosen.length) +
          ' / ' +
          pattern.length,
        percent: (100 * score) / 12,
      })
    }
    if (chosen.length + 1 === pattern.length) {
      pick([])
      show(true)
      next(level + 1)
    } else pick([...chosen, i])
  }
  return (
    <div className="stack">
      <h3>
        {level}/12 • {t(visible ? 'Memorize|நினைவில் கொள்' : 'Find the tiles|கட்டங்களைத் தேடு')}
      </h3>
      <Progress value={(chosen.length * 100) / (level + 2)} />
      <div
        className="grid gap-2 max-w-sm w-full mx-auto"
        style={{ gridTemplateColumns: 'repeat(' + side + ',1fr)' }}
      >
        {cells.map((i) => (
          <button
            aria-label={'Tile ' + (i + 1)}
            aria-pressed={visible ? pattern.includes(i) : chosen.includes(i)}
            disabled={visible || chosen.includes(i)}
            key={i}
            onClick={() => select(i)}
            className="option aspect-square aria-pressed:!bg-violet-600"
          />
        ))}
      </div>
    </div>
  )
}
