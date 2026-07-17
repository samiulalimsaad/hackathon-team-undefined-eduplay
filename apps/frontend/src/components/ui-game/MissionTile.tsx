import type { ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { staggerItem } from '../../lib/motion/variants'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { cn } from './cn'

interface MissionTileProps {
  icon: ReactNode
  name: string
  description?: string
  selected: boolean
  onSelect: () => void
  /** Category chips carry no description and read smaller than engine cards. */
  compact?: boolean
}

/** Single selectable "mission" — a category chip or an engine card, sharing the same select/glow language. */
export function MissionTile({
  icon,
  name,
  description,
  selected,
  onSelect,
  compact,
}: MissionTileProps) {
  const { play } = useSoundEffects()

  return (
    <motion.button
      type="button"
      variants={staggerItem}
      aria-pressed={selected}
      onHoverStart={() => {
        if (window.matchMedia('(pointer: coarse)').matches) return
        play('tile-hover')
      }}
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => {
        play('button-click')
        onSelect()
      }}
      className={cn(
        'relative overflow-visible rounded-xl border-2 text-left transition-colors',
        compact ? 'px-4 py-1.5' : 'p-4',
        selected
          ? 'border-primary bg-primary/20 shadow-glow'
          : 'border-wood-border/40 bg-black/10 opacity-80 hover:border-wood-border hover:bg-black/20 hover:opacity-100',
      )}
    >
      {selected && (
        <>
          <span className="absolute -left-px -top-px h-3 w-3 border-l-2 border-t-2 border-gold" />
          <span className="absolute -right-px -top-px h-3 w-3 border-r-2 border-t-2 border-gold" />
          <span className="absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-gold" />
          <span className="absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-gold" />
        </>
      )}

      <span className={cn('flex items-center', compact ? 'gap-1.5' : 'gap-2')}>
        <span className={compact ? 'text-sm' : 'text-lg'}>{icon}</span>
        <span
          className={cn(
            'font-display font-bold capitalize text-cream',
            compact ? 'text-sm' : 'text-sm',
          )}
        >
          {name}
        </span>
        <AnimatePresence>
          {selected && (
            <motion.span
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="ml-auto text-xs text-gold"
            >
              ✓
            </motion.span>
          )}
        </AnimatePresence>
      </span>

      {description && <p className="mt-1 text-xs text-cream/80">{description}</p>}
    </motion.button>
  )
}
