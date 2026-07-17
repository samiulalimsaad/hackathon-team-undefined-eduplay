import { useState } from 'react'
import { motion } from 'framer-motion'
import type {
  SwapPairs as SwapPairsContent,
  SwapPairsResult,
  SwapTile,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { GameHeader } from './shared'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { MarkdownText } from '../ui-game/MarkdownText'

/**
 * Swap Pairs — click two tiles to swap them until the grid is solved (REAL,
 * no drag). Click a tile to select it, click a second distinct tile to swap
 * their positions, click the same tile again to deselect. `correctOrder` is
 * NEVER revealed; the server compares. This component does NOT compute a score.
 */
export function SwapPairs({ content, onComplete }: GameProps<SwapPairsContent>) {
  const [tiles, setTiles] = useState<SwapTile[]>(content.tiles)
  const [selected, setSelected] = useState<string | null>(null)
  const [swapCount, setSwapCount] = useState(0)
  const { play } = useSoundEffects()

  const columns = Math.min(4, Math.ceil(Math.sqrt(tiles.length)))

  const handleTileClick = (tileId: string) => {
    if (!selected) {
      play('button-click')
      setSelected(tileId)
      return
    }
    if (selected === tileId) {
      setSelected(null)
      return
    }
    play('match-success')
    setTiles((prev) => {
      const next = [...prev]
      const i = next.findIndex((t) => t.id === selected)
      const j = next.findIndex((t) => t.id === tileId)
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
    setSwapCount((c) => c + 1)
    setSelected(null)
  }

  const handleSubmit = () => {
    const result: SwapPairsResult = { finalOrder: tiles.map((t) => t.id) }
    onComplete(result)
  }

  const handleReset = () => {
    play('button-click')
    setTiles(content.tiles)
    setSelected(null)
    setSwapCount(0)
  }

  return (
    <GameShell
      title={content.prompt ?? 'Swap tiles until the grid is in order'}
      onSubmit={handleSubmit}
      onReset={handleReset}
    >
      <GameHeader stats={[{ label: 'swaps', value: swapCount }]} />

      <div
        className="grid gap-3"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {tiles.map((tile) => {
          const isSelected = selected === tile.id
          return (
            <motion.button
              key={tile.id}
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => handleTileClick(tile.id)}
              className={`flex aspect-square items-center justify-center rounded-lg border p-2 text-center font-mono text-sm text-cream transition-colors ${
                isSelected
                  ? 'border-neon-violet bg-neon-violet/20 shadow-glow-sm ring-2 ring-neon-violet/60'
                  : 'border-wood-border/50 bg-black/20 hover:border-neon-cyan/60'
              }`}
            >
              <MarkdownText content={tile.content} />
            </motion.button>
          )
        })}
      </div>
      <p className="mt-4 text-center text-xs text-cream/85">
        {selected
          ? 'Now pick a tile to swap with'
          : 'Pick a tile to select it'}
      </p>
    </GameShell>
  )
}

export default SwapPairs
