import { motion } from 'framer-motion'
import { staggerItem } from '../../lib/motion/variants'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from './cn'

interface WildcardTileProps {
  selected: boolean
  onSelect: () => void
  compact?: boolean
}

/** Shared "Any (AI decides)" tile — a swirling portal, visually distinct from real mission tiles. */
export function WildcardTile({ selected, onSelect, compact }: WildcardTileProps) {
  const { play } = useSoundEffects()
  const reduced = useReducedMotion()

  return (
    <motion.button
      type="button"
      variants={staggerItem}
      aria-pressed={selected}
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => {
        play('wildcard-select')
        onSelect()
      }}
      className={cn(
        'relative overflow-hidden rounded-xl border-2 border-dashed text-left transition-colors',
        compact ? 'px-4 py-1.5' : 'p-4',
        selected
          ? 'border-gold shadow-glow-gold'
          : 'border-neon-violet/60 bg-black/10 hover:border-neon-violet',
      )}
    >
      <motion.span
        aria-hidden
        className="absolute inset-0 opacity-40"
        style={{
          background:
            'conic-gradient(from 0deg, rgb(var(--neon-violet)), rgb(var(--neon-cyan)), rgb(var(--neon-magenta)), rgb(var(--neon-violet)))',
        }}
        animate={reduced ? undefined : { rotate: 360 }}
        transition={
          reduced ? undefined : { duration: 12, repeat: Infinity, ease: 'linear' }
        }
      />
      <span className="relative flex items-center gap-2">
        <span
          className={cn(
            'flex items-center justify-center rounded-full bg-black/40',
            compact ? 'h-5 w-5 text-xs' : 'h-7 w-7 text-sm',
          )}
        >
          🎲
        </span>
        <span className="font-display text-sm font-bold text-cream">
          Any (AI decides)
        </span>
      </span>
    </motion.button>
  )
}
