import { useState } from 'react'
import { motion } from 'framer-motion'
import type {
  SortCategorize as SortCategorizeContent,
  SortCategorizeResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { GameHeader } from './shared'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { MarkdownText } from '../ui-game/MarkdownText'

/**
 * Sort & Categorize — assign each item to its category bucket (REAL).
 * Click an item to select it, then click a bucket to place it there.
 * `categoryId` on each item is NEVER trusted back; the server compares the
 * submitted placements. This component does NOT compute a score.
 */
export function SortCategorize({
  content,
  onComplete,
}: GameProps<SortCategorizeContent>) {
  const [selectedItem, setSelectedItem] = useState<string | null>(null)
  // itemId -> categoryId
  const [placements, setPlacements] = useState<Record<string, string>>({})
  const { play } = useSoundEffects()

  const allPlaced = Object.keys(placements).length === content.items.length

  const handleItemClick = (itemId: string) => {
    play('button-click')
    setSelectedItem((cur) => (cur === itemId ? null : itemId))
  }

  const handleBucketClick = (categoryId: string) => {
    if (!selectedItem) return
    play('match-success')
    setPlacements((prev) => ({ ...prev, [selectedItem]: categoryId }))
    setSelectedItem(null)
  }

  const handleSubmit = () => {
    const result: SortCategorizeResult = {
      placements: Object.entries(placements).map(([itemId, categoryId]) => ({
        itemId,
        categoryId,
      })),
    }
    onComplete(result)
  }

  const handleReset = () => {
    play('button-click')
    setPlacements({})
    setSelectedItem(null)
  }

  const unplacedItems = content.items.filter((item) => !placements[item.id])

  return (
    <GameShell
      title={content.prompt ?? 'Sort each item into its category'}
      onSubmit={handleSubmit}
      onReset={handleReset}
      canSubmit={allPlaced}
    >
      <GameHeader
        progress={
          content.items.length
            ? Object.keys(placements).length / content.items.length
            : 0
        }
      />

      {/* Unplaced items tray */}
      <div className="mb-4 flex flex-wrap gap-2">
        {unplacedItems.map((item) => {
          const isSelected = selectedItem === item.id
          return (
            <motion.button
              key={item.id}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => handleItemClick(item.id)}
              className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                isSelected
                  ? 'border-neon-violet bg-neon-violet/20 text-cream shadow-glow-sm'
                  : 'border-wood-border/50 bg-black/20 text-cream hover:bg-black/10'
              }`}
            >
              <MarkdownText content={item.label} />
            </motion.button>
          )
        })}
        {unplacedItems.length === 0 && (
          <p className="text-xs text-cream/80">All items placed.</p>
        )}
      </div>

      {/* Category buckets */}
      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: `repeat(${content.categories.length}, minmax(0, 1fr))`,
        }}
      >
        {content.categories.map((cat) => {
          const items = content.items.filter(
            (item) => placements[item.id] === cat.id,
          )
          return (
            <div
              key={cat.id}
              onClick={() => handleBucketClick(cat.id)}
              className={`min-h-24 rounded-lg border-2 border-dashed p-3 transition-colors ${
                selectedItem
                  ? 'border-neon-cyan/60 bg-black/10 cursor-pointer'
                  : 'border-wood-border/40 bg-black/10'
              }`}
            >
              <p className="mb-2 text-center text-sm font-medium text-cream">
                <MarkdownText content={cat.label} />
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {items.map((item) => (
                  <span
                    key={item.id}
                    className="rounded-md border border-success/50 bg-success/20 px-2 py-1 text-xs text-cream shadow-glow-accent"
                  >
                    <MarkdownText content={item.label} />
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-4 text-center text-xs text-cream/70">
        {selectedItem
          ? 'Now pick its category bucket'
          : `${Object.keys(placements).length} / ${content.items.length} sorted — pick an item`}
      </p>
    </GameShell>
  )
}

export default SortCategorize
