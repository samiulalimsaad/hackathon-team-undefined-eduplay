import { useDraggable } from '@dnd-kit/core'

type DndState = { isDragging: boolean }

interface DraggableItemProps {
  id: string
  children: React.ReactNode
  className?: string | ((state: DndState) => string)
  style?: React.CSSProperties
  disabled?: boolean
}

export function DraggableItem({
  id,
  children,
  className = '',
  style: baseStyle,
  disabled = false,
}: DraggableItemProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id,
    disabled,
  })

  const dragTransform = transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : ''
  const style: React.CSSProperties | undefined =
    baseStyle || dragTransform
      ? {
          ...baseStyle,
          transform: [baseStyle?.transform, dragTransform].filter(Boolean).join(' ') || undefined,
        }
      : undefined

  const resolvedClassName =
    typeof className === 'function' ? className({ isDragging }) : className

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`cursor-grab select-none active:cursor-grabbing ${resolvedClassName} ${
        typeof className === 'function'
          ? ''
          : isDragging
            ? 'opacity-70 shadow-glow-sm z-50'
            : ''
      }`}
    >
      {children}
    </div>
  )
}
