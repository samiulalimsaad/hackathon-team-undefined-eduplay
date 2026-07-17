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
    'group relative w-full rounded-2xl border-2 p-5 pt-6 text-left shadow-[inset_0_2px_0_rgb(255,255,255/0.25),inset_0_-3px_0_rgb(0,0,0/0.2),0_3px_0_0_rgb(var(--wood-border))] transition-all',
    'bg-gradient-to-b from-wood-light to-wood border-wood-border',
    locked
      ? 'cursor-not-allowed opacity-50 grayscale'
      : completed
        ? 'hover:brightness-110 hover:shadow-glow-gold'
        : 'hover:brightness-110 hover:shadow-glow',
    className,
  )

  const grassTufts = (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-1 -top-2 h-4 w-6 rounded-full bg-gradient-to-t from-neon-violet to-neon-violet/60"
        style={{ transform: 'rotate(-8deg)' }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-1 -top-2 h-4 w-6 rounded-full bg-gradient-to-t from-neon-violet to-neon-violet/60"
        style={{ transform: 'rotate(8deg)' }}
      />
    </>
  )

  if (locked) {
    return (
      <motion.div variants={staggerItem} className={base} aria-disabled="true">
        {grassTufts}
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
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      )}
    >
      {grassTufts}
      {children}
    </motion.button>
  )
}
