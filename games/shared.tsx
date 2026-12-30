import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../components/shell'
export type Result = {
  title: string
  detail: string
  percent?: number
  score?: number
  unit?: string
  review?: string[]
}
export type Props = { id: number; finish: (r: Result) => void }
export function Progress({ value }: { value: number }) {
  return (
    <div
      className="track"
      role="progressbar"
      aria-label="Progress"
      aria-valuenow={Math.round(value)}
    >
      <motion.div initial={{ width: 0 }} animate={{ width: value + '%' }} />
    </div>
  )
}
export function useTimer(seconds: number, active: boolean, key: number = 0) {
  const [left, set] = useState(seconds)
  useEffect(() => {
    set(seconds)
    if (!active) return
    const end = performance.now() + seconds * 1000
    const timer = setInterval(() => {
      const n = Math.max(0, Math.ceil((end - performance.now()) / 1000))
      set(n)
      if (!n) clearInterval(timer)
    }, 100)
    return () => clearInterval(timer)
  }, [active, key, seconds])
  return left
}
export function Selector({ items, choose }: { items: string[]; choose: (i: number) => void }) {
  const { t } = useApp()
  return (
    <div className="actions">
      {items.map((s, i) => (
        <button className="btn" key={i} onClick={() => choose(i)}>
          {t(s)}
        </button>
      ))}
    </div>
  )
}
