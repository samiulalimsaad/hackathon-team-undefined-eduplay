import { useState } from 'react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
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
      className={`cursor-grab select-none rounded-md border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-slate-100 active:cursor-grabbing ${
        isDragging ? 'opacity-60 ring-1 ring-indigo-500' : ''
      }`}
    >
      {line.code}
    </li>
  )
}

export function CodeAssembler({
  content,
  onComplete,
}: GameProps<CodeAssemblerContent>) {
  const [lines, setLines] = useState<ShuffledLine[]>(content.shuffledLines)

  const sensors = useSensors(useSensor(PointerSensor))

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
