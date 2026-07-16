import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { staggerItem } from '../../lib/motion/variants'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { cn } from './cn'

interface GameCardProps {
  children: ReactNode
  onClick?: () => void
  locked?: boolean
  completed?: boolean
  className?: string
}

/** Clickable glass card for grids (lobby/topic-select), with locked/completed states. */
export function GameCard({
  children,
  onClick,
  locked,
  completed,
  className,
}: GameCardProps) {
  const { play } = useSoundEffects()
  const base = cn(
    'group relative w-full rounded-2xl border p-5 text-left backdrop-blur-md transition-all',
    locked
      ? 'cursor-not-allowed border-border/60 bg-surface/30 opacity-50'
      : completed
        ? 'border-gold/40 bg-surface/60 hover:border-gold/70 hover:shadow-glow-gold'
        : 'border-border/60 bg-surface/60 hover:border-neon-violet/60 hover:shadow-glow-sm',
    className,
  )

  if (locked) {
    return (
      <motion.div variants={staggerItem} className={base} aria-disabled="true">
        {children}
      </motion.div>
    )
  }

  return (
    <motion.button
      type="button"
      variants={staggerItem}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => {
        play('button-click')
        onClick?.()
      }}
      className={cn(
        base,
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      )}
    >
      {children}
    </motion.button>
  )
}
