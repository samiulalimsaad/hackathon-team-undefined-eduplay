import type { ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'

/**
 * Wraps the app so every Framer Motion animation respects reduced motion.
 * Precedence (OS vs. manual Settings override) is resolved once, inside
 * `useReducedMotion` — components should never re-implement that logic.
 */
export function MotionConfigProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()

  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      {children}
    </MotionConfig>
  )
}
