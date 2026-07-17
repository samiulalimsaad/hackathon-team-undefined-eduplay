import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { xpBarFill } from '../../lib/motion/variants'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { cn } from './cn'

/** Matches the backend's leveling policy (`apps/backend/src/lib/leveling.ts`): 100 XP per level. */
const XP_PER_LEVEL = 100

interface XPBarProps {
  xp: number
  level: number
  className?: string
  compact?: boolean
}

/** Animated XP progress bar with a level-up pulse when `level` increases. */
export function XPBar({ xp, level, className, compact }: XPBarProps) {
  const { play } = useSoundEffects()
  const prevLevel = useRef(level)
  const [justLeveledUp, setJustLeveledUp] = useState(false)

  useEffect(() => {
    if (level > prevLevel.current) {
      setJustLeveledUp(true)
      play('level-up')
      const timer = setTimeout(() => setJustLeveledUp(false), 900)
      prevLevel.current = level
      return () => clearTimeout(timer)
    }
    prevLevel.current = level
  }, [level, play])

  const pct = ((xp % XP_PER_LEVEL) / XP_PER_LEVEL) * 100

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span className="font-display shrink-0 rounded-full border-2 border-wood-border bg-gradient-to-b from-wood-light to-wood px-2.5 py-0.5 text-xs font-bold text-cream shadow-[inset_0_1px_0_rgb(255,255,255/0.3)]">
        Lv {level}
      </span>
      <div
        className={cn(
          'relative overflow-hidden rounded-full bg-surface-2',
          compact ? 'h-2 w-20' : 'h-2.5 w-32',
        )}
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${xp} XP, level ${level}`}
      >
        <motion.div
          className={cn(
            'h-full rounded-full bg-gradient-to-r from-neon-violet to-neon-violet/80',
            justLeveledUp && 'shadow-glow',
          )}
          custom={pct}
          variants={xpBarFill}
          initial="initial"
          animate="animate"
        />
      </div>
      {!compact && (
        <span className="text-xs tabular-nums text-muted">{xp} XP</span>
      )}
    </div>
  )
}
