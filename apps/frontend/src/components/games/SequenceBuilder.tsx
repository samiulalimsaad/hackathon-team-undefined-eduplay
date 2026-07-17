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
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { motion } from 'framer-motion'
import type {
  SequenceBuilder as SequenceBuilderContent,
  SequenceBuilderResult,
  SequenceStep,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { MarkdownText } from '../ui-game/MarkdownText'

/**
 * Sequence Builder — reorder shuffled runtime-behavior steps to match how a
 * code snippet actually executes (REAL, dnd-kit). `correctOrder` is NEVER
 * revealed; the server compares. This component does NOT compute a score.
 */

function SortableStep({ step, index }: { step: SequenceStep; index: number }) {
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
      className="cursor-grab select-none active:cursor-grabbing"
    >
      <motion.div
        whileHover={{ scale: 1.01 }}
        className={`flex items-center gap-3 rounded-md border px-3 py-2 text-sm text-cream transition-colors ${
          isDragging
            ? 'border-neon-violet bg-black/30 opacity-70 shadow-glow-sm'
            : 'border-wood-border/50 bg-black/20 hover:border-neon-cyan/60'
        }`}
      >
        <span className="font-mono text-xs text-cream/70">{index + 1}</span>
        <span><MarkdownText content={step.text} /></span>
      </motion.div>
    </li>
  )
}

export function SequenceBuilder({
  content,
  onComplete,
}: GameProps<SequenceBuilderContent>) {
  const [steps, setSteps] = useState<SequenceStep[]>(content.steps)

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
    const result: SequenceBuilderResult = { order: steps.map((s) => s.id) }
    onComplete(result)
  }

  const handleReset = () => {
    setSteps(content.steps)
  }

  return (
    <GameShell
      title={content.prompt ?? 'Order the steps to match how this code runs'}
      onSubmit={handleSubmit}
      onReset={handleReset}
    >
      <pre className="mb-4 overflow-x-auto rounded-md border border-wood-border/50 bg-black/30 p-3 font-mono text-sm text-cream">
        <code>{content.codeSnippet}</code>
      </pre>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={steps.map((s) => s.id)}
          strategy={verticalListSortingStrategy}
        >
          <ul className="flex flex-col gap-2">
            {steps.map((step, i) => (
              <SortableStep key={step.id} step={step} index={i} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </GameShell>
  )
}

export default SequenceBuilder
