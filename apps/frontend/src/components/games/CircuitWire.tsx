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
  CircuitWire as CircuitWireContent,
  CircuitWireResult,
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
 * Circuit Wire — drag a right-side output onto the left-side component it
 * belongs to, like wiring a real circuit board. A racing/electronics re-skin
 * of match-connect (same dnd-kit machinery, circuit-board visuals). The
 * server compares the submitted connection set to `solution` — `solution` is
 * never revealed to the client. This component does NOT compute a score.
 */
export function CircuitWire({
  content,
  onComplete,
}: GameProps<CircuitWireContent>) {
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
    const result: CircuitWireResult = {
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
      title={content.prompt ?? 'Wire each component to its matching output'}
      onSubmit={handleSubmit}
      onReset={handleReset}
      canSubmit={allLinked}
      engine="circuit-wire"
    >
      <GameHeader
        progress={content.left.length ? Object.keys(links).length / content.left.length : 0}
        stats={[
          { label: 'wired', value: `${Object.keys(links).length}/${content.left.length}` },
        ]}
      />

      <div className="mb-3 hidden items-center justify-between rounded-md border border-neon-cyan/30 bg-neon-cyan/5 px-3 py-1.5 font-display text-[10px] uppercase tracking-widest text-neon-cyan md:flex">
        <span>⚡ Components</span>
        <span>Outputs</span>
      </div>

      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
          <ul className="flex flex-col gap-2">
            {content.left.map((item) => {
              const linkedTo = links[item.id]
              const linkedRight = linkedTo ? rightById.get(linkedTo) : null
              const isWired = !!linkedRight
              return (
                <li key={item.id}>
                  <DroppableZone
                    id={`left:${item.id}`}
                    className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                      isWired
                        ? 'border-neon-cyan/60 bg-neon-cyan/10 text-neon-cyan shadow-[0_0_12px_rgb(var(--neon-cyan)/0.35)]'
                        : 'border-wood-border/50 bg-black/20 text-cream'
                    }`}
                    activeClassName="border-neon-violet/70 bg-neon-violet/10 shadow-glow-sm"
                  >
                    <span className="font-medium">
                      <MarkdownText content={item.label} />
                    </span>
                    {linkedRight && (
                      <span className="mt-1 block text-xs text-neon-cyan">
                        ⚡ {linkedRight.label}
                      </span>
                    )}
                  </DroppableZone>
                </li>
              )
            })}
          </ul>

          <ul className="flex flex-col gap-2">
            {availableRight.map((item) => (
              <li key={item.id}>
                <motion.div whileHover={{ x: -2 }}>
                  <DraggableItem
                    id={`right:${item.id}`}
                    className="w-full rounded-lg border border-wood-border/50 bg-black/20 px-3 py-2 text-left text-sm text-cream hover:border-neon-cyan/60 hover:bg-black/10"
                  >
                    <MarkdownText content={item.label} />
                  </DraggableItem>
                </motion.div>
              </li>
            ))}
            {availableRight.length === 0 && (
              <li className="rounded-lg border border-dashed border-wood-border/30 bg-black/10 px-3 py-2 text-center text-xs text-cream/60">
                All outputs wired
              </li>
            )}
          </ul>
        </div>
        <DragOverlay>
          {activeRight ? (
            <div className="w-full rounded-lg border border-neon-cyan/60 bg-black/30 px-3 py-2 text-left text-sm text-neon-cyan shadow-glow-sm">
              <MarkdownText content={activeRight.label} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <p className="mt-4 text-center text-xs text-cream/85">
        {allLinked
          ? 'All components wired — submit when ready'
          : `${Object.keys(links).length} / ${content.left.length} wired — drag an output onto its component`}
      </p>
    </GameShell>
  )
}

export default CircuitWire
