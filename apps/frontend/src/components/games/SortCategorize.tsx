import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { motion } from 'framer-motion'
import type {
  SortCategorize as SortCategorizeContent,
  SortCategorizeResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import {
  GameHeader,
  DraggableItem,
  DroppableZone,
  useDragOverlayState,
} from './shared'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { MarkdownText } from '../ui-game/MarkdownText'

/**
 * Sort & Categorize — drag items into labeled buckets (REAL, dnd-kit).
 * Items are dragged from a tray into category buckets. The server compares
 * submitted placements against each item's `categoryId`. This component
 * does NOT compute a score.
 */
export function SortCategorize({
  content,
  onComplete,
}: GameProps<SortCategorizeContent>) {
  // itemId -> categoryId
  const [placements, setPlacements] = useState<Record<string, string>>({})
  const { play } = useSoundEffects()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor),
  )

  const unplacedItems = content.items.filter((item) => !placements[item.id])
  const allPlaced = unplacedItems.length === 0

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over) return
    const itemId = String(active.id).replace('item:', '')
    const categoryId = String(over.id).replace('cat:', '')
    play('match-success')
    setPlacements((prev) => ({ ...prev, [itemId]: categoryId }))
  }

  const { activeId, onDragStart, onDragEnd } = useDragOverlayState(handleDragEnd)

  const activeItem = activeId
    ? content.items.find((i) => i.id === activeId.replace('item:', ''))
    : null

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
  }

  return (
    <GameShell
      title={content.prompt ?? 'Sort each item into its category'}
      onSubmit={handleSubmit}
      onReset={handleReset}
      canSubmit={allPlaced}
      engine="sort-categorize"
    >
      <GameHeader
        progress={
          content.items.length
            ? Object.keys(placements).length / content.items.length
            : 0
        }
      />

      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        {/* Category buckets */}
        <div
          className="mb-4 grid gap-4"
          style={{
            gridTemplateColumns: `repeat(${content.categories.length}, minmax(0, 1fr))`,
          }}
        >
          {content.categories.map((cat) => {
            const items = content.items.filter(
              (item) => placements[item.id] === cat.id,
            )
            return (
              <DroppableZone
                key={cat.id}
                id={`cat:${cat.id}`}
                className="min-h-24 rounded-lg border-2 border-dashed border-wood-border/40 bg-black/10 p-3 transition-colors"
                activeClassName="border-neon-cyan/60 bg-neon-cyan/10"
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
              </DroppableZone>
            )
          })}
        </div>

        {/* Unplaced items tray */}
        <div className="flex flex-wrap gap-2 rounded-lg border border-wood-border/30 bg-black/10 p-3">
          {unplacedItems.map((item) => (
            <motion.div key={item.id} whileHover={{ scale: 1.03 }}>
              <DraggableItem
                id={`item:${item.id}`}
                className="rounded-lg border border-wood-border/50 bg-black/20 px-3 py-1.5 text-sm text-cream hover:bg-black/10"
              >
                <MarkdownText content={item.label} />
              </DraggableItem>
            </motion.div>
          ))}
          {unplacedItems.length === 0 && (
            <p className="text-xs text-cream/80">All items placed.</p>
          )}
        </div>
        <DragOverlay>
          {activeItem ? (
            <div className="rounded-lg border border-neon-cyan/60 bg-black/20 px-3 py-1.5 text-sm text-cream shadow-glow-sm">
              <MarkdownText content={activeItem.label} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <p className="mt-4 text-center text-xs text-cream/70">
        {allPlaced
          ? 'All items sorted — submit when ready'
          : `${Object.keys(placements).length} / ${content.items.length} sorted — drag an item to its bucket`}
      </p>
    </GameShell>
  )
}

export default SortCategorize
