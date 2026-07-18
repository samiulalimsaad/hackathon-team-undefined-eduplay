import { useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '../ui-game/cn'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { getScoreLabel } from '../../lib/selfEvalLabels'

const LEVEL_COLORS: Record<number, { bg: string; active: string; ring: string; glow: string }> = {
  1: { bg: 'bg-red-800/30', active: 'bg-red-500', ring: 'ring-red-500', glow: 'shadow-[0_0_12px_rgb(239,68,68/0.4)]' },
  2: { bg: 'bg-orange-800/30', active: 'bg-orange-500', ring: 'ring-orange-500', glow: 'shadow-[0_0_12px_rgb(249,115,22/0.4)]' },
  3: { bg: 'bg-yellow-800/30', active: 'bg-yellow-500', ring: 'ring-yellow-500', glow: 'shadow-[0_0_12px_rgb(234,179,8/0.4)]' },
  4: { bg: 'bg-cyan-800/30', active: 'bg-neon-cyan', ring: 'ring-neon-cyan', glow: 'shadow-[0_0_12px_rgb(var(--neon-cyan)/0.4)]' },
  5: { bg: 'bg-gold/30', active: 'bg-gold', ring: 'ring-gold', glow: 'shadow-[0_0_16px_rgb(var(--glow-gold)/0.5)]' },
}

interface LevelBarProps {
  value: number
  onChange: (value: number) => void
}

export function LevelBar({ value, onChange }: LevelBarProps) {
  const { play } = useSoundEffects()
  const [hovered, setHovered] = useState<number | null>(null)

  const activeScore = hovered ?? value
  const label = getScoreLabel(activeScore)

  return (
    <div className="space-y-3">
      {/* Large score display */}
      <div className="text-center">
        <motion.div
          key={activeScore}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          className="inline-flex items-baseline gap-1"
        >
          <span className="font-display text-5xl font-black text-cream">{activeScore}</span>
          <span className="font-display text-lg font-bold text-cream/50">/ 5</span>
        </motion.div>
        <motion.p
          key={`label-${activeScore}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className={cn(
            'mt-1 font-display text-sm font-bold tracking-wide',
            activeScore === 5 && 'text-gold',
            activeScore === 4 && 'text-neon-cyan',
            activeScore === 3 && 'text-yellow-400',
            activeScore === 2 && 'text-orange-400',
            activeScore === 1 && 'text-red-400',
          )}
        >
          {label}
        </motion.p>
      </div>

      {/* 5-segment bar */}
      <div className="flex gap-2" role="radiogroup" aria-label="Score level">
        {[1, 2, 3, 4, 5].map((score) => {
          const colors = LEVEL_COLORS[score]
          const isSelected = value === score
          const isHovered = hovered === score
          const isActive = isSelected || isHovered
          return (
            <motion.button
              key={score}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`Score ${score}: ${getScoreLabel(score)}`}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              onMouseEnter={() => setHovered(score)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => {
                play('toggle-switch')
                onChange(score)
              }}
              className={cn(
                'relative flex-1 h-12 rounded-xl border-2 font-display text-sm font-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                isActive
                  ? cn(colors.active, 'text-wood-dark border-transparent', colors.glow, 'ring-2', colors.ring)
                  : cn(colors.bg, 'text-cream/40 border-wood-border/30 hover:border-wood-border/60'),
              )}
            >
              {score}
              {isSelected && (
                <motion.div
                  layoutId="level-indicator"
                  className="absolute -bottom-1.5 left-1/2 h-1 w-4 -translate-x-1/2 rounded-full bg-current"
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                />
              )}
            </motion.button>
          )
        })}
      </div>

      {/* Description preview */}
      <motion.div
        key={`desc-${activeScore}`}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
        className="rounded-xl border border-wood-border/30 bg-black/20 px-4 py-3"
        aria-live="polite"
      >
        <p className="text-xs text-cream/70">
          {QUESTIONS_DESC?.[activeScore - 1]}
        </p>
      </motion.div>
    </div>
  )
}

// Inline descriptions per level (kept short, matching the existing style)
const QUESTIONS_DESC: string[] = [
  'I face significant learning problems and need a different approach.',
  'I have learning difficulties but am slowly figuring things out.',
  'I have a normal learning pace with occasional challenges.',
  'I rarely face learning problems and grasp concepts quickly.',
  'I have absolutely no learning problems — it feels effortless.',
]
