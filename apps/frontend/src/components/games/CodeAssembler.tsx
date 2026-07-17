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
  CodeAssembler as CodeAssemblerContent,
  CodeAssemblerResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { SortableItem } from './shared'
import { MarkdownText } from '../ui-game/MarkdownText'

/**
 * Code Assembler — reorder shuffled code lines (REAL, dnd-kit). Player drags rows
 * into order; on submit we emit the id order. `correctOrder` is NEVER revealed;
 * the server compares. This component does NOT compute a score.
 */

export function CodeAssembler({
  content,
  onComplete,
}: GameProps<CodeAssemblerContent>) {
  const [lines, setLines] = useState(content.shuffledLines)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setLines((prev) => {
      const oldIndex = prev.findIndex((l) => l.id === active.id)
      const newIndex = prev.findIndex((l) => l.id === over.id)
      return arrayMove(prev, oldIndex, newIndex)
    })
  }

  const handleSubmit = () => {
    const result: CodeAssemblerResult = { order: lines.map((l) => l.id) }
    onComplete(result)
  }

  const handleReset = () => {
    setLines(content.shuffledLines)
  }

  return (
<GameShell
  title={content.prompt ?? `Assemble the ${content.language} snippet`}
  onSubmit={handleSubmit}
  onReset={handleReset}
  engine="code-assembler"
>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={lines.map((l) => l.id)}
          strategy={verticalListSortingStrategy}
        >
          <ul className="flex flex-col gap-2">
            {lines.map((line) => (
              <SortableItem key={line.id} id={line.id}>
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  className="rounded-md border border-wood-border/50 bg-black/20 px-3 py-2 font-mono text-sm text-cream transition-colors hover:border-neon-cyan/60"
                >
                  <MarkdownText content={line.code} />
                </motion.div>
              </SortableItem>
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </GameShell>
  )
}

export default CodeAssembler
