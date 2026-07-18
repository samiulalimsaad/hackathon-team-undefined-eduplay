import { useMemo, useRef, useState } from 'react'
import type {
  TreasureHunt as TreasureHuntContent,
  TreasureHuntResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { GameHeader, SceneCanvas } from './shared'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'

/**
 * Treasure Hunt — tap hotspots on a scene to reveal clues. In "sequential"
 * mode only the next expected clue (by `order`) is tappable; in "free" mode
 * any unfound clue is tappable. This component never computes a score — the
 * server re-derives correctness from `foundOrder` against the frozen content.
 */
export function TreasureHunt({ content, onComplete }: GameProps<TreasureHuntContent>) {
  const [foundOrder, setFoundOrder] = useState<string[]>([])
  const [hintsUsed, setHintsUsed] = useState(0)
  const [activeHint, setActiveHint] = useState<string | null>(null)
  const [revealText, setRevealText] = useState<string | null>(null)
  const [mismatch, setMismatch] = useState(false)
  const { play } = useSoundEffects()
  const startedAtRef = useRef(Date.now())

  const foundIds = useMemo(() => new Set(foundOrder), [foundOrder])

  const sortedByOrder = useMemo(
    () =>
      [...content.clues]
        .filter((c) => c.order !== undefined)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [content.clues],
  )

  const nextExpectedId =
    content.mode === 'sequential' ? sortedByOrder[foundOrder.length]?.id : undefined

  const allFound = foundOrder.length === content.clues.length

  const isTappable = (id: string) => {
    if (foundIds.has(id)) return false
    if (content.mode === 'free') return true
    return id === nextExpectedId
  }

  const handleHotspotClick = (id: string) => {
    if (foundIds.has(id)) return
    if (!isTappable(id)) {
      play('mismatch')
      setMismatch(true)
      setTimeout(() => setMismatch(false), 350)
      return
    }
    const clue = content.clues.find((c) => c.id === id)
    if (!clue) return
    play('match-success')
    setFoundOrder((prev) => [...prev, id])
    setRevealText(clue.clueText)
    setActiveHint(null)
    setTimeout(() => setRevealText(null), 2500)
  }

  const handleHint = () => {
    const targetId =
      content.mode === 'sequential'
        ? nextExpectedId
        : content.clues.find((c) => !foundIds.has(c.id))?.id
    const clue = content.clues.find((c) => c.id === targetId)
    if (!clue) return
    setHintsUsed((n) => n + 1)
    setActiveHint(clue.hintText)
    play('button-click')
  }

  const handleReset = () => {
    setFoundOrder([])
    setHintsUsed(0)
    setActiveHint(null)
    setRevealText(null)
    startedAtRef.current = Date.now()
  }

  const handleSubmit = () => {
    const result: TreasureHuntResult = {
      foundOrder,
      hintsUsed,
      timeMs: Date.now() - startedAtRef.current,
    }
    onComplete(result)
  }

  const hotspots = content.clues.map((c) => ({
    id: c.id,
    x: c.hotspot.x,
    y: c.hotspot.y,
    muted: content.mode === 'sequential' && c.id !== nextExpectedId && !foundIds.has(c.id),
  }))

  return (
    <GameShell
      title={content.prompt ?? 'Find every clue hidden in the scene'}
      onSubmit={handleSubmit}
      onReset={handleReset}
      canSubmit={allFound}
      engine="treasure-hunt"
    >
      <GameHeader
        progress={content.clues.length ? foundOrder.length / content.clues.length : 0}
        stats={[
          { label: 'found', value: `${foundOrder.length}/${content.clues.length}` },
          { label: 'hints', value: hintsUsed },
        ]}
      />

      <div
        className={`relative transition-colors duration-200 ${mismatch ? 'ring-2 ring-neon-magenta/60' : ''}`}
      >
        <SceneCanvas
          background={content.scene.background}
          hotspots={hotspots}
          foundIds={foundIds}
          onHotspotClick={handleHotspotClick}
        />

        {revealText && (
          <div className="absolute inset-x-4 bottom-4 rounded-lg border border-gold/50 bg-black/80 p-3 text-sm text-cream shadow-lg">
            {revealText}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleHint}
          disabled={allFound}
          className="rounded-full border border-wood-border/50 bg-black/20 px-4 py-1.5 text-xs font-medium text-cream/80 transition-colors hover:bg-black/30 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Need a hint? (-points)
        </button>
        {activeHint && <p className="flex-1 text-xs text-cream/70">{activeHint}</p>}
      </div>
    </GameShell>
  )
}

export default TreasureHunt
