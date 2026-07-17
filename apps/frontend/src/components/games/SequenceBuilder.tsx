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
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { motion } from 'framer-motion'
import type {
  SequenceBuilder as SequenceBuilderContent,
  SequenceBuilderResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { SortableItem } from './shared'
import { MarkdownText } from '../ui-game/MarkdownText'

/**
 * Sequence Builder — reorder shuffled runtime-behavior steps to match how a
 * code snippet actually executes (REAL, dnd-kit). `correctOrder` is NEVER
 * revealed; the server compares. This component does NOT compute a score.
 */

export function SequenceBuilder({
  content,
  onComplete,
}: GameProps<SequenceBuilderContent>) {
  const [steps, setSteps] = useState(content.steps)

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
  engine="sequence-builder"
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
              <SortableItem key={step.id} id={step.id}>
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  className="flex items-center gap-3 rounded-md border border-wood-border/50 bg-black/20 px-3 py-2 text-sm text-cream transition-colors hover:border-neon-cyan/60"
                >
                  <span className="font-mono text-xs text-cream/70">{i + 1}</span>
                  <span><MarkdownText content={step.text} /></span>
                </motion.div>
              </SortableItem>
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </GameShell>
  )
}

export default SequenceBuilder
