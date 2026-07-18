import { useState } from 'react'
import type { DragStartEvent, DragEndEvent } from '@dnd-kit/core'

export function useDragOverlayState(onDragEnd: (event: DragEndEvent) => void) {
  const [activeId, setActiveId] = useState<string | null>(null)
  return {
    activeId,
    onDragStart: (event: DragStartEvent) => setActiveId(String(event.active.id)),
    onDragEnd: (event: DragEndEvent) => {
      setActiveId(null)
      onDragEnd(event)
    },
  }
}
