import { useDroppable } from '@dnd-kit/core'

type DndState = { isOver: boolean }

interface DroppableZoneProps {
  id: string
  children: React.ReactNode
  className?: string | ((state: DndState) => string)
  style?: React.CSSProperties
  activeClassName?: string
  isHighlighted?: boolean
  disabled?: boolean
  as?: 'div' | 'span'
}

export function DroppableZone({
  id,
  children,
  className = '',
  style,
  activeClassName = 'border-neon-violet/70 bg-neon-violet/10',
  isHighlighted = false,
  disabled = false,
  as: Tag = 'div',
}: DroppableZoneProps) {
  const { setNodeRef, isOver } = useDroppable({ id, disabled })

  const resolvedClassName = typeof className === 'function' ? className({ isOver }) : className

  return (
    <Tag
      ref={setNodeRef}
      style={style}
      className={`${resolvedClassName} ${
        typeof className === 'function' ? '' : isOver || isHighlighted ? activeClassName : ''
      }`}
    >
      {children}
    </Tag>
  )
}
