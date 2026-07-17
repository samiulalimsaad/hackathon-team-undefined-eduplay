import { useState } from 'react'
import {
  DndContext,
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
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { motion } from 'framer-motion'
import type {
  SequenceSort as SequenceSortContent,
  SequenceSortResult,
  SequenceSortStep,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { GameHeader } from './shared'
import { MarkdownText } from '../ui-game/MarkdownText'

/**
 * Sequence Sort — drag shuffled steps into order on a horizontal conveyor
 * belt (REAL, dnd-kit). Mechanically identical to code-assembler's reorder,
 * but presented as a horizontal belt rather than a vertical list.
 * `correctOrder` is NEVER revealed; the server compares. This component does
 * NOT compute a score.
 */

function BeltTile({ step, index }: { step: SequenceSortStep; index: number }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: step.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <li
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="flex-shrink-0 cursor-grab select-none active:cursor-grabbing"
    >
      <motion.div
        whileHover={{ scale: 1.03 }}
        className={`relative flex h-24 w-40 flex-col items-center justify-center rounded-lg border px-3 py-2 text-center font-mono text-sm text-cream transition-colors ${
          isDragging
            ? 'border-neon-violet bg-black/30 opacity-70 shadow-glow-sm'
            : 'border-wood-border/50 bg-black/20 hover:border-neon-cyan/60'
        }`}
      >
        <span className="absolute -top-2 -left-2 flex h-6 w-6 items-center justify-center rounded-full border border-neon-cyan/60 bg-black/60 text-xs font-bold text-neon-cyan">
          {index + 1}
        </span>
        <MarkdownText content={step.label} />
      </motion.div>
    </li>
  )
}

export function SequenceSort({
  content,
  onComplete,
}: GameProps<SequenceSortContent>) {
  const [steps, setSteps] = useState<SequenceSortStep[]>(content.steps)

  const sensors = useSensors(
    useSensor(PointerSensor),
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
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={steps.map((s) => s.id)}
            strategy={horizontalListSortingStrategy}
          >
            <ul className="relative flex flex-row gap-4">
              {steps.map((step, index) => (
                <BeltTile key={step.id} step={step} index={index} />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      </div>
    </GameShell>
  )
}

export default SequenceSort
