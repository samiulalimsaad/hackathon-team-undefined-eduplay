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
  MatchConnect as MatchConnectContent,
  MatchConnectResult,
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
 * Match & Connect — drag right items onto left items to link them (REAL,
 * dnd-kit). The server compares the submitted connection set to `solution`
 * — `solution` is never revealed to the client. Content is shuffled
 * server-side before delivery. This component does NOT compute a score.
 */
export function MatchConnect({
  content,
  onComplete,
}: GameProps<MatchConnectContent>) {
  // One right per left (leftId -> rightId).
  const [links, setLinks] = useState<Record<string, string>>({})
  const { play } = useSoundEffects()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor),
  )

  const rightById = useMemo(
    () => new Map(content.right.map((r) => [r.id, r])),
    [content.right],
  )

  const usedRightIds = new Set(Object.values(links))
  const unlinkedLeft = content.left.filter((l) => !links[l.id])
  const availableRight = content.right.filter((r) => !usedRightIds.has(r.id))
  const allLinked = unlinkedLeft.length === 0

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over) return
    const rightId = String(active.id).replace('right:', '')
    const leftId = String(over.id).replace('left:', '')
    play('match-success')
    setLinks((prev) => ({ ...prev, [leftId]: rightId }))
  }

  const { activeId, onDragStart, onDragEnd } = useDragOverlayState(handleDragEnd)

  const activeRight = activeId
    ? rightById.get(activeId.replace('right:', ''))
    : null

  const handleSubmit = () => {
    const result: MatchConnectResult = {
      connections: Object.entries(links).map(([leftId, rightId]) => ({
        leftId,
        rightId,
      })),
    }
    onComplete(result)
  }

  const handleReset = () => {
    play('button-click')
    setLinks({})
  }

  return (
    <GameShell
      title={content.prompt ?? 'Connect each item on the left to its match'}
      onSubmit={handleSubmit}
      onReset={handleReset}
      canSubmit={allLinked}
      engine="match-connect"
    >
      <GameHeader
        progress={content.left.length ? Object.keys(links).length / content.left.length : 0}
      />

      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
          {/* Left column — drop targets */}
          <ul className="flex flex-col gap-2">
            {content.left.map((item) => {
              const linkedTo = links[item.id]
              const linkedRight = linkedTo ? rightById.get(linkedTo) : null
              return (
                <li key={item.id}>
                  <DroppableZone
                    id={`left:${item.id}`}
                    className="w-full rounded-lg border border-wood-border/50 bg-black/20 px-3 py-2 text-left text-sm text-cream transition-colors"
                    activeClassName="border-neon-violet/70 bg-neon-violet/10 shadow-glow-sm"
                  >
                    <span className="font-medium">
                      <MarkdownText content={item.label} />
                    </span>
                    {linkedRight && (
                      <span className="mt-1 block text-xs text-success">
                        → {linkedRight.label}
                      </span>
                    )}
                  </DroppableZone>
                </li>
              )
            })}
          </ul>

          {/* Right column — draggable items */}
          <ul className="flex flex-col gap-2">
            {availableRight.map((item) => (
              <li key={item.id}>
                <motion.div whileHover={{ x: -2 }}>
                  <DraggableItem
                    id={`right:${item.id}`}
                    className="w-full rounded-lg border border-wood-border/50 bg-black/20 px-3 py-2 text-left text-sm text-cream hover:bg-black/10"
                  >
                    <MarkdownText content={item.label} />
                  </DraggableItem>
                </motion.div>
              </li>
            ))}
            {availableRight.length === 0 && (
              <li className="rounded-lg border border-dashed border-wood-border/30 bg-black/10 px-3 py-2 text-center text-xs text-cream/60">
                All items connected
              </li>
            )}
          </ul>
        </div>
        <DragOverlay>
          {activeRight ? (
            <div className="w-full rounded-lg border border-neon-cyan/60 bg-black/20 px-3 py-2 text-left text-sm text-cream shadow-glow-sm">
              <MarkdownText content={activeRight.label} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <p className="mt-4 text-center text-xs text-cream/85">
        {allLinked
          ? 'All items connected — submit when ready'
          : `${Object.keys(links).length} / ${content.left.length} connected — drag a right item onto its left match`}
      </p>
    </GameShell>
  )
}

export default MatchConnect
