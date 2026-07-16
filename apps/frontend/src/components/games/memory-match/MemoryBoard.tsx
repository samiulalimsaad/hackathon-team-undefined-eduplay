import { useMemo } from 'react'
import type { Card } from './lib/types'
import { calculateColumns, gridTemplate } from './lib/boardLayout'
import { MemoryCard } from './MemoryCard'
import type { ThemeConfig } from '@eduplay/schemas'

interface MemoryBoardProps {
  cards: Card[]
  flippedIds: string[]
  matchedPairIds: Set<string>
  locked: boolean
  theme?: ThemeConfig
  columns?: number
  onFlip: (cardId: string) => void
}

/** Responsive card grid that adapts columns to board size and viewport. */
export function MemoryBoard({
  cards,
  flippedIds,
  matchedPairIds,
  locked,
  theme,
  columns: explicitColumns,
  onFlip,
}: MemoryBoardProps) {
  const pairCount = new Set(cards.map((c) => c.pairId)).size
  const columns = calculateColumns(pairCount, explicitColumns)
  const template = gridTemplate(columns)

  // Build position-indexed array for aria labels
  const sortedCards = useMemo(
    () => [...cards].sort((a, b) => a.position - b.position),
    [cards],
  )

  return (
    <div
      role="grid"
      aria-label="Memory game board"
      className="grid gap-2 sm:gap-3 w-full"
      style={{ gridTemplateColumns: template }}
    >
      {sortedCards.map((card) => (
        <MemoryCard
          key={card.cardId}
          cardId={card.cardId}
          pairId={card.pairId}
          face={card.face}
          isFlipped={flippedIds.includes(card.cardId)}
          isMatched={matchedPairIds.has(card.pairId)}
          isLocked={locked}
          matchedStyle={theme?.matchedStyle ?? 'glow'}
          cardStyle={theme?.cardStyle ?? 'rounded'}
          onFlip={onFlip}
          position={card.position}
        />
      ))}
    </div>
  )
}
