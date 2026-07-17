import { memo, useCallback, useMemo } from 'react'
import type { CardFace } from '@eduplay/schemas'
import { CardFaceRenderer } from './CardFace'
import { useReducedMotion } from '../../../hooks/useReducedMotion'

interface MemoryCardProps {
  cardId: string
  pairId: string
  face: CardFace
  isFlipped: boolean
  isMatched: boolean
  isLocked: boolean
  matchedStyle: 'glow' | 'fade' | 'scale'
  cardStyle: 'rounded' | 'square' | 'minimal'
  onFlip: (cardId: string) => void
  position: number
}

const CARD_STYLE_CLASSES = {
  rounded: 'rounded-xl',
  square: 'rounded-lg',
  minimal: 'rounded-md',
} as const

const MATCHED_STYLE_CLASSES = {
  glow: 'memory-card-matched-glow',
  fade: 'opacity-70',
  scale: 'memory-card-matched-scale',
} as const

/** Individual memory card with 3D flip animation. */
export const MemoryCard = memo(function MemoryCard({
  cardId,
  face,
  isFlipped,
  isMatched,
  isLocked,
  matchedStyle,
  cardStyle,
  onFlip,
  position,
}: MemoryCardProps) {
  const reducedMotion = useReducedMotion()
  const rounded = CARD_STYLE_CLASSES[cardStyle]

  const handleClick = useCallback(() => {
    if (!isFlipped && !isMatched && !isLocked) {
      onFlip(cardId)
    }
  }, [cardId, isFlipped, isMatched, isLocked, onFlip])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleClick()
      }
    },
    [handleClick],
  )

  const flipped = isFlipped || isMatched
  const matchedClass = isMatched ? MATCHED_STYLE_CLASSES[matchedStyle] : ''

  const ariaLabel = useMemo(() => {
    if (isFlipped || isMatched) {
      const content = face.alt ?? face.value
      return isMatched ? `Matched: ${content}` : `Revealed: ${content}`
    }
    return `Card ${position + 1}, hidden`
  }, [isFlipped, isMatched, face, position])

  return (
    <button
      type="button"
      role="gridcell"
      aria-label={ariaLabel}
      aria-roledescription="memory card"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={isFlipped || isMatched || isLocked}
      className={`memory-card-container relative aspect-square ${rounded} border border-wood-border/50 bg-black/20 transition-colors hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-default ${matchedClass}`}
      style={{ animationDelay: `${position * 0.02}s` }}
    >
      <div
        className="memory-card-inner"
        data-flipped={flipped ? 'true' : 'false'}
        data-reduced-motion={reducedMotion ? 'true' : 'false'}
      >
        {/* Back face (hidden side — shows "?" or pattern) */}
        <div
          className={`memory-card-back ${rounded} border border-wood-border/50 bg-wood-dark/60 memory-card-pattern`}
        >
          <span className="text-xl font-bold text-cream/70">?</span>
        </div>

        {/* Front face (content side) */}
        <div
          className={`memory-card-front ${rounded} border text-wood-border ${
            isMatched
              ? 'border-success/60 bg-success/20'
              : 'border-primary bg-wood-light/90'
          } p-2`}
        >
          <CardFaceRenderer face={face} />
        </div>
      </div>
    </button>
  )
})
