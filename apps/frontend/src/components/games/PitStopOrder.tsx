import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { motion } from 'framer-motion'
import type {
  PitStopOrder as PitStopOrderContent,
  PitStopOrderResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { GameHeader, SortableItem, useDragOverlayState } from './shared'
import { MarkdownText } from '../ui-game/MarkdownText'

/**
 * Pit Stop Order — drag shuffled pit-crew steps into the correct sequence on a
 * conveyor belt. A racing-themed re-skin of sequence-sort (same dnd-kit
 * machinery, race-car visuals). `correctOrder` is NEVER revealed to the
 * client; the server compares the submitted order. This component does NOT
 * compute a score.
 */
export function PitStopOrder({
  content,
  onComplete,
}: GameProps<PitStopOrderContent>) {
  const [steps, setSteps] = useState(content.steps)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setSteps((prev) => {
      const oldIndex = prev.findIndex((s) => s.id === active.id)
      const newIndex = prev.findIndex((s) => s.id === over.id)
      return arrayMove(prev, oldIndex, newIndex)
    })
  }

  const { activeId, onDragStart, onDragEnd } = useDragOverlayState(handleDragEnd)

  const activeStep = activeId ? steps.find((s) => s.id === activeId) : null
  const activeIndex = activeStep ? steps.findIndex((s) => s.id === activeId) : -1

  const handleSubmit = () => {
    const result: PitStopOrderResult = { order: steps.map((s) => s.id) }
    onComplete(result)
  }

  const handleReset = () => setSteps(content.steps)

  return (
    <GameShell
      title={content.prompt ?? 'Drag the pit-crew steps into the right race-day order'}
      onSubmit={handleSubmit}
      onReset={handleReset}
      engine="pit-stop-order"
    >
      <GameHeader stats={[{ label: 'pit steps', value: steps.length }]} />

      <div className="relative overflow-x-auto rounded-lg border border-wood-border/30 bg-gradient-to-r from-neon-cyan/5 via-black/10 to-neon-magenta/5 p-4">
        <div className="mb-3 flex items-center justify-between text-xs font-display uppercase tracking-widest text-gold/80">
          <span>🏁 Pit Entry</span>
          <span className="text-cream/60">{steps.length} steps</span>
          <span>Track 🏎️</span>
        </div>
        <div
          className="pointer-events-none absolute inset-x-4 top-1/2 h-1 -translate-y-1/2 rounded-full opacity-40"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, var(--color-neon-cyan, #22d3ee) 0 12px, transparent 12px 24px)',
          }}
        />
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
        >
          <SortableContext
            items={steps.map((s) => s.id)}
            strategy={horizontalListSortingStrategy}
          >
            <ul className="relative flex flex-row gap-4">
              {steps.map((step, index) => (
                <SortableItem key={step.id} id={step.id} className="flex-shrink-0">
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    className="relative flex h-28 w-44 flex-col items-center justify-center gap-1 rounded-lg border border-wood-border/50 bg-black/30 px-3 py-2 text-center font-mono text-sm text-cream transition-colors hover:border-neon-magenta/60"
                  >
                    <span className="absolute -top-2 -left-2 flex h-6 w-6 items-center justify-center rounded-full border border-neon-magenta/60 bg-black/60 text-xs font-bold text-neon-magenta">
                      {index + 1}
                    </span>
                    <span className="text-lg">🔧</span>
                    <MarkdownText content={step.label} />
                  </motion.div>
                </SortableItem>
              ))}
            </ul>
          </SortableContext>
          <DragOverlay>
            {activeStep ? (
              <div className="relative flex h-28 w-44 flex-col items-center justify-center gap-1 rounded-lg border border-neon-magenta/60 bg-black/30 px-3 py-2 text-center font-mono text-sm text-cream shadow-glow-sm">
                <span className="absolute -top-2 -left-2 flex h-6 w-6 items-center justify-center rounded-full border border-neon-magenta/60 bg-black/60 text-xs font-bold text-neon-magenta">
                  {activeIndex + 1}
                </span>
                <span className="text-lg">🔧</span>
                <MarkdownText content={activeStep.label} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </GameShell>
  )
}

export default PitStopOrder
