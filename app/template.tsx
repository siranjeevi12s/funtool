'use client'
import { motion, useReducedMotion } from 'framer-motion'
export default function Template({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      initial={reduced ? false : { y: 4 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.18 }}
    >
      {children}
    </motion.div>
  )
}
