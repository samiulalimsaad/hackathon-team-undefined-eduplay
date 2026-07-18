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
  SequenceSort as SequenceSortContent,
  SequenceSortResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { GameHeader, SortableItem, useDragOverlayState } from './shared'
import { MarkdownText } from '../ui-game/MarkdownText'

/**
 * Sequence Sort — drag shuffled steps into order on a horizontal conveyor
 * belt (REAL, dnd-kit). Mechanically identical to code-assembler's reorder,
 * but presented as a horizontal belt rather than a vertical list.
 * `correctOrder` is NEVER revealed; the server compares. This component does
 * NOT compute a score.
 */

export function SequenceSort({
  content,
  onComplete,
}: GameProps<SequenceSortContent>) {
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
    const result: SequenceSortResult = { order: steps.map((s) => s.id) }
    onComplete(result)
  }

  const handleReset = () => {
    setSteps(content.steps)
  }

  return (
<GameShell
  title={content.prompt ?? 'Arrange the steps in the correct order'}
  onSubmit={handleSubmit}
  onReset={handleReset}
  engine="sequence-sort"
>
      <GameHeader stats={[{ label: 'steps', value: steps.length }]} />

      <div className="relative overflow-x-auto rounded-lg border border-wood-border/30 bg-black/10 p-4">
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
                    className="relative flex h-24 w-40 flex-col items-center justify-center rounded-lg border border-wood-border/50 bg-black/20 px-3 py-2 text-center font-mono text-sm text-cream transition-colors hover:border-neon-cyan/60"
                  >
                    <span className="absolute -top-2 -left-2 flex h-6 w-6 items-center justify-center rounded-full border border-neon-cyan/60 bg-black/60 text-xs font-bold text-neon-cyan">
                      {index + 1}
                    </span>
                    <MarkdownText content={step.label} />
                  </motion.div>
                </SortableItem>
              ))}
            </ul>
          </SortableContext>
          <DragOverlay>
            {activeStep ? (
              <div className="relative flex h-24 w-40 flex-col items-center justify-center rounded-lg border border-neon-cyan/60 bg-black/20 px-3 py-2 text-center font-mono text-sm text-cream shadow-glow-sm">
                <span className="absolute -top-2 -left-2 flex h-6 w-6 items-center justify-center rounded-full border border-neon-cyan/60 bg-black/60 text-xs font-bold text-neon-cyan">
                  {activeIndex + 1}
                </span>
                <MarkdownText content={activeStep.label} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </GameShell>
  )
}

export default SequenceSort
