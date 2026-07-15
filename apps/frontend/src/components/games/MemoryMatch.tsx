import { useMemo, useState } from 'react'
import type {
  MemoryMatch as MemoryMatchContent,
  MemoryMatchResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'

/**
 * Memory Match — flip cards two at a time to find concept pairs (REAL).
 * The deck is built from `content.pairs`: each pair yields two cards sharing a
 * pairId. Matching is derived on the client for UX, but the RESULT sent to the
 * server is only the set of matched pair ids — the server re-validates. This
 * component does NOT compute a score.
 */

interface Card {
  cardId: string
  pairId: string
  face: string
}

/** Fisher-Yates shuffle (display order only; correctness is server-side). */
function shuffle<T>(input: T[]): T[] {
  const arr = [...input]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function MemoryMatch({
  content,
  onComplete,
}: GameProps<MemoryMatchContent>) {
  // Build + shuffle the deck once per mount.
  const deck = useMemo<Card[]>(
    () =>
      shuffle(
        content.pairs.flatMap((p) => [
          { cardId: `${p.id}:a`, pairId: p.id, face: p.a },
          { cardId: `${p.id}:b`, pairId: p.id, face: p.b },
        ]),
      ),
    [content.pairs],
  )

  // Up to two face-up unmatched cards; `locked` while a mismatch is displayed.
  const [flipped, setFlipped] = useState<string[]>([])
  const [matched, setMatched] = useState<Set<string>>(new Set())
  const [locked, setLocked] = useState(false)

  const allMatched = matched.size === content.pairs.length

  const cardById = (id: string) => deck.find((c) => c.cardId === id)!

  const handleFlip = (card: Card) => {
    if (locked || matched.has(card.pairId)) return
    if (flipped.includes(card.cardId)) return
    if (flipped.length === 2) return

    const next = [...flipped, card.cardId]
    setFlipped(next)

    if (next.length === 2) {
      const [a, b] = next.map(cardById)
      if (a.pairId === b.pairId) {
        // Match — keep both revealed, clear the working pair.
        setMatched((prev) => new Set(prev).add(a.pairId))
        setFlipped([])
      } else {
        // Mismatch — briefly show both, then flip back.
        setLocked(true)
        window.setTimeout(() => {
          setFlipped([])
          setLocked(false)
        }, 800)
      }
    }
  }

  const handleSubmit = () => {
    const result: MemoryMatchResult = { matchedPairIds: [...matched] }
    onComplete(result)
  }

  return (
    <GameShell
      title={content.prompt ?? 'Flip the cards and match each pair'}
      onSubmit={handleSubmit}
      canSubmit={allMatched}
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {deck.map((card) => {
          const isUp = flipped.includes(card.cardId) || matched.has(card.pairId)
          const isDone = matched.has(card.pairId)
          return (
            <button
              key={card.cardId}
              type="button"
              onClick={() => handleFlip(card)}
              disabled={isUp || locked}
              aria-label={isUp ? card.face : 'Hidden card'}
              className={`flex h-24 items-center justify-center rounded-xl border px-2 text-center text-sm font-medium transition-colors ${
                isDone
                  ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                  : isUp
                    ? 'border-primary bg-surface text-foreground'
                    : 'border-border bg-background text-muted hover:bg-surface'
              }`}
            >
              {isUp ? card.face : '?'}
            </button>
          )
        })}
      </div>
      <p className="mt-4 text-center text-xs text-muted">
        {matched.size} / {content.pairs.length} pairs matched
      </p>
    </GameShell>
  )
}

export default MemoryMatch
