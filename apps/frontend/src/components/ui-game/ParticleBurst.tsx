import { useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { particleBurst } from '../../lib/motion/variants'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { seededRandom } from './seededRandom'

const COLORS = ['bg-neon-violet', 'bg-neon-cyan', 'bg-neon-magenta', 'bg-gold']
const MAX_PARTICLES = 24

interface ParticleBurstProps {
  active: boolean
  count?: number
}

/** Transform/opacity-only particle burst for reward/achievement moments. Capped particle count. */
export function ParticleBurst({ active, count = 18 }: ParticleBurstProps) {
  const reduced = useReducedMotion()
  const n = Math.min(count, MAX_PARTICLES)

  const particles = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const angle = (i / n) * Math.PI * 2
        const distance = 60 + seededRandom(i * 17.31) * 60
        return {
          id: i,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
          delay: seededRandom(i * 53.77) * 0.15,
          color: COLORS[i % COLORS.length],
        }
      }),
    [n],
  )

  if (reduced) return null

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
      <AnimatePresence>
        {active &&
          particles.map((p) => (
            <motion.span
              key={p.id}
              custom={{ x: p.x, y: p.y, delay: p.delay }}
              variants={particleBurst}
              initial="hidden"
              animate="visible"
              exit="exit"
              className={`absolute h-2 w-2 rounded-full ${p.color}`}
            />
          ))}
      </AnimatePresence>
    </div>
  )
}
