import { useState } from 'react'
import { DndContext, type DragEndEvent } from '@dnd-kit/core'
import type {
  SwapPairs as SwapPairsContent,
  SwapPairsResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { GameHeader, DraggableItem, DroppableZone } from './shared'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { MarkdownText } from '../ui-game/MarkdownText'

/**
 * Swap Pairs — drag one tile onto another to swap them until the grid is
 * solved (REAL, dnd-kit). Each tile is both draggable and droppable — the
 * tile's DroppableZone wraps its DraggableItem, sharing the same id. Dropping
 * one tile onto another swaps their positions. `correctOrder` is NEVER
 * revealed; the server compares. This component does NOT compute a score.
 */

export function SwapPairs({ content, onComplete }: GameProps<SwapPairsContent>) {
  const [tiles, setTiles] = useState(content.tiles)
  const [swapCount, setSwapCount] = useState(0)
  const { play } = useSoundEffects()

  const columns = Math.min(4, Math.ceil(Math.sqrt(tiles.length)))

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over) return
    const activeId = String(active.id).replace('tile:', '')
    const overId = String(over.id).replace('tile:', '')
    if (activeId === overId) return

    play('match-success')
    setTiles((prev) => {
      const next = [...prev]
      const i = next.findIndex((t) => t.id === activeId)
      const j = next.findIndex((t) => t.id === overId)
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
    setSwapCount((c) => c + 1)
  }

  const handleSubmit = () => {
    const result: SwapPairsResult = { finalOrder: tiles.map((t) => t.id) }
    onComplete(result)
  }

  const handleReset = () => {
    play('button-click')
    setTiles(content.tiles)
    setSwapCount(0)
  }

  return (
    <GameShell
      title={content.prompt ?? 'Swap tiles until the grid is in order'}
      onSubmit={handleSubmit}
      onReset={handleReset}
      engine="swap-pairs"
    >
      <GameHeader stats={[{ label: 'swaps', value: swapCount }]} />

      <DndContext onDragEnd={handleDragEnd}>
        <div
          className="grid gap-3"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {tiles.map((tile) => (
            <DroppableZone
              key={tile.id}
              id={`tile:${tile.id}`}
              className="aspect-square rounded-lg"
              activeClassName="ring-2 ring-neon-cyan shadow-glow-accent"
            >
              <DraggableItem
                id={`tile:${tile.id}`}
                className="flex h-full w-full items-center justify-center rounded-lg border border-wood-border/50 bg-black/20 p-2 text-center font-mono text-sm text-cream transition-colors hover:border-neon-cyan/60"
              >
                <MarkdownText content={tile.content} />
              </DraggableItem>
            </DroppableZone>
          ))}
        </div>
      </DndContext>

      <p className="mt-4 text-center text-xs text-cream/85">
        Drag a tile onto another to swap them
      </p>
    </GameShell>
  )
}

export default SwapPairs
