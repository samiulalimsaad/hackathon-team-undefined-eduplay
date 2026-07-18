import { motion } from 'framer-motion'
import { MASTERY_LEVELS } from '@eduplay/schemas'
import type { SkillStatus } from '@eduplay/schemas'
import { cn } from '../ui-game/cn'

const SEGMENT_COLORS: Record<string, string> = {
  gray: 'bg-gray-600',
  stone: 'bg-stone-500',
  green: 'bg-green-500',
  cyan: 'bg-neon-cyan',
  blue: 'bg-blue-500',
  violet: 'bg-violet-500',
  gold: 'bg-gold',
}

const SEGMENT_ACTIVE_COLORS: Record<string, string> = {
  gray: 'bg-gray-500',
  stone: 'bg-stone-400',
  green: 'bg-green-400',
  cyan: 'bg-neon-cyan',
  blue: 'bg-blue-400',
  violet: 'bg-violet-400',
  gold: 'bg-gold',
}

interface SkillMasteryBarProps {
  masteryLevel: number
  status: SkillStatus
  className?: string
}

export function SkillMasteryBar({ masteryLevel, status, className }: SkillMasteryBarProps) {
  const activeIndex = MASTERY_LEVELS.findIndex((l) => l.key === status)

  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex gap-0.5" role="progressbar" aria-valuenow={masteryLevel} aria-valuemin={0} aria-valuemax={100}>
        {MASTERY_LEVELS.slice(1).map((level, i) => {
          const isActive = i <= activeIndex - 1
          return (
            <motion.div
              key={level.key}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: isActive ? 1 : 0.3 }}
              transition={{ duration: 0.4, delay: i * 0.05, ease: 'easeOut' }}
              className={cn(
                'h-1.5 flex-1 origin-left rounded-full',
                isActive ? SEGMENT_ACTIVE_COLORS[level.color] : SEGMENT_COLORS[level.color],
                isActive && 'shadow-[0_0_6px_rgb(var(--glow-primary)/0.3)]',
              )}
            />
          )
        })}
      </div>
    </div>
  )
}
