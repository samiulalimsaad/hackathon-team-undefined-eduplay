import { useMemo, useState } from 'react'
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
  JigsawAssembly as JigsawAssemblyContent,
  JigsawAssemblyResult,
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
import { useViewportTier } from '../../hooks/useViewportTier'

/**
 * Jigsaw Assembly — drag pieces from a tray onto labeled grid slots (REAL,
 * dnd-kit — many-to-many drop-into-target, not a linear reorder).
 * `acceptsPieceId` is NEVER revealed; the server compares. This component
 * does NOT compute a score.
 */

export function JigsawAssembly({
  content,
  onComplete,
}: GameProps<JigsawAssemblyContent>) {
  const [placements, setPlacements] = useState<Record<string, string>>({})
  const { play } = useSoundEffects()
  const viewportTier = useViewportTier()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor),
  )

  const requestedColumns = content.columns ?? 3
  const columns =
    viewportTier === 'mobile'
      ? Math.min(requestedColumns, 2)
      : viewportTier === 'tablet'
        ? Math.min(requestedColumns, 3)
        : requestedColumns

  const pieceById = useMemo(
    () => new Map(content.pieces.map((p) => [p.id, p])),
    [content.pieces],
  )

  const placedPieceIds = new Set(Object.values(placements))
  const trayPieces = content.pieces.filter((p) => !placedPieceIds.has(p.id))

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over) return
    const pieceId = String(active.id).replace('piece:', '')
    const slotId = String(over.id).replace('slot:', '')
    play('match-success')
    setPlacements((prev) => ({ ...prev, [slotId]: pieceId }))
  }

  const { activeId, onDragStart, onDragEnd } = useDragOverlayState(handleDragEnd)

  const activePiece = activeId
    ? pieceById.get(activeId.replace('piece:', ''))
    : null

  const handleSubmit = () => {
    const result: JigsawAssemblyResult = { placements }
    onComplete(result)
  }

  const handleReset = () => {
    play('button-click')
    setPlacements({})
  }

  const placedCount = Object.keys(placements).length

  return (
<GameShell
  title={content.prompt ?? 'Drag each piece onto its matching slot'}
  onSubmit={handleSubmit}
  canSubmit={placedCount === content.slots.length}
  onReset={handleReset}
  engine="jigsaw-assembly"
>
      <GameHeader
        progress={content.slots.length ? placedCount / content.slots.length : 0}
      />

      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <div
          className="mb-4 grid gap-3"
          style={{
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          }}
        >
          {content.slots.map((slot) => {
            const placedLabel = placements[slot.id]
              ? (pieceById.get(placements[slot.id])?.label ?? null)
              : null
            return (
              <DroppableZone
                key={slot.id}
                id={`slot:${slot.id}`}
                className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-lg border-2 p-3 text-center transition-colors ${
                  placedLabel
                    ? 'border-neon-cyan/60 border-solid bg-neon-cyan/10 shadow-glow-sm'
                    : 'border-wood-border/40 border-dashed bg-black/10'
                }`}
                activeClassName={
                  placedLabel ? '' : 'border-neon-violet/70 border-dashed bg-neon-violet/10'
                }
              >
                {slot.label && (
                  <span className="text-xs text-cream/80">
                    <MarkdownText content={slot.label} />
                  </span>
                )}
                <span className="text-sm font-medium text-cream">
                  {placedLabel ? <MarkdownText content={placedLabel} /> : '—'}
                </span>
              </DroppableZone>
            )
          })}
        </div>

        <div className="flex flex-wrap gap-2 rounded-lg border border-wood-border/30 bg-black/10 p-3">
          {trayPieces.map((piece) => (
            <motion.div key={piece.id} whileHover={{ scale: 1.03 }}>
              <DraggableItem
                id={`piece:${piece.id}`}
                className="rounded-md border border-wood-border/50 bg-black/20 px-3 py-2 text-sm text-cream hover:border-neon-cyan/60"
              >
                <MarkdownText content={piece.label} />
              </DraggableItem>
            </motion.div>
          ))}
          {trayPieces.length === 0 && (
            <p className="text-xs text-cream/80">All pieces placed.</p>
          )}
        </div>
        <DragOverlay>
          {activePiece ? (
            <div className="rounded-md border border-neon-cyan/60 bg-black/20 px-3 py-2 text-sm text-cream shadow-glow-sm">
              <MarkdownText content={activePiece.label} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </GameShell>
  )
}

export default JigsawAssembly
