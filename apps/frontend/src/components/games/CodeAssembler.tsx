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
  CodeAssembler as CodeAssemblerContent,
  CodeAssemblerResult,
  ShuffledLine,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'

/**
 * Code Assembler — reorder shuffled code lines (REAL, dnd-kit). Player drags rows
 * into order; on submit we emit the id order. `correctOrder` is NEVER revealed;
 * the server compares. This component does NOT compute a score.
 */

function SortableRow({ line }: { line: ShuffledLine }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: line.id })

  // dnd-kit owns `transform`/`transition` on this exact node (via `style`).
  // Any Framer Motion hover/tap feedback lives on the nested child below so
  // the two animation systems never fight over the same `style.transform`.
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
        className={`rounded-md border px-3 py-2 font-mono text-sm text-foreground transition-colors ${
          isDragging
            ? 'border-neon-violet bg-surface-2 opacity-70 shadow-glow-sm'
            : 'border-border bg-background/60 hover:border-neon-cyan/50'
        }`}
      >
        {line.code}
      </motion.div>
    </li>
  )
}

export function CodeAssembler({
  content,
  onComplete,
}: GameProps<CodeAssemblerContent>) {
  const [lines, setLines] = useState<ShuffledLine[]>(content.shuffledLines)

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

  return (
    <GameShell
      title={content.prompt ?? `Assemble the ${content.language} snippet`}
      onSubmit={handleSubmit}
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
              <SortableRow key={line.id} line={line} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </GameShell>
  )
}

export default CodeAssembler
