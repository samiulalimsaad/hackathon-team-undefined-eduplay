import { useEffect, useMemo, useRef, useState } from 'react'
import type {
  TreasureHunt as TreasureHuntContent,
  TreasureHuntResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { GameHeader, SceneCanvas, type SceneTheme } from './shared'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'

/**
 * Map the AI's free-text `scene.theme` to one of the five supported
 * SceneCanvas themes so the scene actually picks up a texture overlay
 * and a themed frame. Anything we can't classify falls back to corkboard.
 */
const SCENE_THEME_KEYWORDS: Record<SceneTheme, string[]> = {
  corkboard: ['cork', 'board', 'study', 'library', 'classroom', 'class', 'notice', 'pin', 'wall'],
  desk: ['desk', 'office', 'kitchen', 'table', 'counter', 'home', 'bedroom', 'study desk'],
  workshop: ['workshop', 'lab', 'laboratory', 'garage', 'factory', 'tool', 'maker', 'science'],
  shelf: ['shelf', 'store', 'shop', 'market', 'library shelf', 'bookshelf', 'rack'],
  chalkboard: ['chalk', 'board', 'black', 'class', 'lecture', 'teach', 'school'],
}

function mapSceneTheme(theme?: string): SceneTheme {
  if (!theme) return 'corkboard'
  const needle = theme.toLowerCase()
  let best: { theme: SceneTheme; hits: number } = { theme: 'corkboard', hits: 0 }
  for (const candidate of Object.keys(SCENE_THEME_KEYWORDS) as SceneTheme[]) {
    const hits = SCENE_THEME_KEYWORDS[candidate].filter((kw) => needle.includes(kw)).length
    if (hits > best.hits) best = { theme: candidate, hits }
  }
  return best.theme
}

/**
 * Treasure Hunt — tap hotspots on a scene to reveal clues. In "sequential"
 * mode only the next expected clue (by `order`) is tappable; in "free" mode
 * any unfound clue is tappable. This component never computes a score — the
 * server re-derives correctness from `foundOrder` against the frozen content.
 */
export function TreasureHunt({ content, onComplete }: GameProps<TreasureHuntContent>) {
  const [foundOrder, setFoundOrder] = useState<string[]>([])
  const [hintsUsed, setHintsUsed] = useState(0)
  const [activeHint, setActiveHint] = useState<{ id: string; text: string } | null>(null)
  const [revealText, setRevealText] = useState<string | null>(null)
  const [mismatch, setMismatch] = useState(false)
  const [showStarterTip, setShowStarterTip] = useState(true)
  const { play } = useSoundEffects()
  const startedAtRef = useRef(Date.now())

  // Auto-dismiss the starter tooltip after 5s …
  useEffect(() => {
    if (!showStarterTip) return
    const t = setTimeout(() => setShowStarterTip(false), 5000)
    return () => clearTimeout(t)
  }, [showStarterTip])

  // … or as soon as the player finds their first clue.
  useEffect(() => {
    if (foundOrder.length > 0) setShowStarterTip(false)
  }, [foundOrder.length])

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
    setActiveHint({ id: clue.id, text: clue.hintText })
    play('button-click')
  }

  const handleReset = () => {
    setFoundOrder([])
    setHintsUsed(0)
    setActiveHint(null)
    setRevealText(null)
    setShowStarterTip(true)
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
    width: 10,
    height: 10,
    muted: content.mode === 'sequential' && c.id !== nextExpectedId && !foundIds.has(c.id),
    tappable: isTappable(c.id),
  }))

  const recapClues = useMemo(() => {
    if (content.mode === 'sequential') {
      return [...content.clues]
        .filter((c) => c.order !== undefined)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    }
    return foundOrder
      .map((id) => content.clues.find((c) => c.id === id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c))
  }, [content.clues, content.mode, foundOrder])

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
        {showStarterTip && (
          <p
            role="status"
            className="mb-2 text-center text-xs font-medium text-cream/80"
          >
            ✨ Tap a glowing dot to find a clue
          </p>
        )}
        <SceneCanvas
          background={content.scene.background}
          hotspots={hotspots}
          foundIds={foundIds}
          onHotspotClick={handleHotspotClick}
          sceneTheme={mapSceneTheme(content.scene.theme)}
          highlightedHotspotId={activeHint?.id}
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
        {activeHint && <p className="flex-1 text-xs text-cream/70">{activeHint.text}</p>}
      </div>

      {allFound && (
        <section
          aria-label="What you learned"
          className="mt-4 rounded-xl border border-gold/40 bg-black/40 p-4 shadow-[0_0_20px_rgba(255,215,0,0.08)]"
        >
          <h3 className="mb-2 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wide text-gold">
            <span aria-hidden="true">📖</span>
            What you learned
          </h3>
          <ol className="space-y-2">
            {recapClues.map((clue, i) => (
              <li
                key={clue.id}
                className="flex items-start gap-2 rounded-md bg-black/30 p-2 text-sm text-cream/90"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-500/30 text-[0.7rem] text-green-300"
                >
                  {i + 1}
                </span>
                <span>{clue.clueText}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </GameShell>
  )
}

export default TreasureHunt
