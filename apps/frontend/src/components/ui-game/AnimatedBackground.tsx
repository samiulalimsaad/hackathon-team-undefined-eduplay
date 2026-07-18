import { useMemo } from 'react'
import { useLocation } from '@tanstack/react-router'
import { motion } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import bgImage from '../../assets/image/bg.webp'
import { seededRandom } from './seededRandom'

const MAX_PARTICLES = 20

interface AnimatedBackgroundProps {
  /** 'subtle' reduces particle count/opacity — use during gameplay so it doesn't compete for GPU/attention. */
  intensity?: 'full' | 'subtle'
}

/**
 * Fixed jungle-clearing gradient + drifting leaf-dust layer, mounted once
 * behind every route in the root layout. Transform/opacity only (no layout
 * properties) to stay GPU-cheap.
 *
 * The bg.webp + dark overlay + radial accent gradients match what
 * TopicSelect/Onboarding render locally so the learner feels like they're
 * inside the same game world on every page.
 */
export function AnimatedBackground({ intensity }: AnimatedBackgroundProps) {
  const reduced = useReducedMotion()
  const location = useLocation()
  // Gameplay screens need GPU/attention budget for their own animations —
  // keep the ambient background subtle there instead of competing with them.
  const resolvedIntensity =
    intensity ?? (location.pathname.startsWith('/play/') ? 'subtle' : 'full')
  const count = resolvedIntensity === 'subtle' ? 6 : MAX_PARTICLES

  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: seededRandom(i * 12.9898) * 100,
        top: seededRandom(i * 78.233) * 100,
        size: 2 + seededRandom(i * 37.719) * 3,
        duration: 22 + seededRandom(i * 4.618) * 24,
        delay: seededRandom(i * 91.345) * -30,
      })),
    [count],
  )

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-bg-grad-start via-bg-grad-mid to-bg-grad-end"
    >
      {/* Jungle scene photo — same asset, dimmed, that TopicSelect / Onboarding
          used to render themselves. Lives at the bottom of the stack so the
          dark overlay and accent gradients sit on top of it. */}
      <img
        src={bgImage}
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full object-cover opacity-44"
      />
      <div className="absolute inset-0 bg-[rgb(8_16_12_/_0.82)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgb(var(--neon-violet)/0.14),transparent_45%),radial-gradient(circle_at_80%_70%,rgb(var(--neon-cyan)/0.10),transparent_45%)]" />
      {!reduced &&
        particles.map((p) => (
          <motion.span
            key={p.id}
            className="absolute rounded-full bg-neon-violet/50 dark:bg-neon-violet/40"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: p.size,
              height: p.size,
            }}
            animate={{ y: [-16, 16, -16], opacity: [0.1, 0.45, 0.1] }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
    </div>
  )
}

export default AnimatedBackground
