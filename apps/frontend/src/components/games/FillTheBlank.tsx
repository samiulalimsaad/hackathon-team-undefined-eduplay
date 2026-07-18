import { useMemo, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { motion } from 'framer-motion'
import type {
  FillTheBlank as FillTheBlankContent,
  FillTheBlankResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import {
  GameHeader,
  DraggableItem,
  DroppableZone,
  useDragOverlayState,
} from './shared'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { MarkdownText } from '../ui-game/MarkdownText'

/**
 * Fill the Blank — drag tokens from a bank into inline blanks (REAL, dnd-kit
 * — drop-into-target, not a linear reorder).
 * `solution` is NEVER revealed; the server compares. This component does NOT
 * compute a score.
 */

type Segment = { type: 'text'; value: string } | { type: 'blank'; id: string }

function splitTemplate(template: string): Segment[] {
  const parts: Segment[] = []
  const re = /\{\{(\w+)\}\}/g
  let last = 0
  let match: RegExpExecArray | null
  while ((match = re.exec(template))) {
    if (match.index > last) {
      parts.push({ type: 'text', value: template.slice(last, match.index) })
    }
    parts.push({ type: 'blank', id: match[1] })
    last = match.index + match[0].length
  }
  if (last < template.length) {
    parts.push({ type: 'text', value: template.slice(last) })
  }
  return parts
}

export function FillTheBlank({
  content,
  onComplete,
}: GameProps<FillTheBlankContent>) {
  const [filled, setFilled] = useState<Record<string, string>>({})
  const { play } = useSoundEffects()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor),
  )

  const segments = useMemo(() => splitTemplate(content.template), [content.template])

  const tokenById = useMemo(
    () => new Map(content.tokenBank.map((t) => [t.id, t])),
    [content.tokenBank],
  )

  const placedTokenIds = new Set(Object.values(filled))
  const bankTokens = content.tokenBank.filter((t) => !placedTokenIds.has(t.id))

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over) return
    const tokenId = String(active.id).replace('token:', '')
    const blankId = String(over.id).replace('blank:', '')
    play('match-success')
    setFilled((prev) => ({ ...prev, [blankId]: tokenId }))
  }

  const { activeId, onDragStart, onDragEnd } = useDragOverlayState(handleDragEnd)

  const activeToken = activeId
    ? tokenById.get(activeId.replace('token:', ''))
    : null

  const handleSubmit = () => {
    const result: FillTheBlankResult = { filled }
    onComplete(result)
  }

  const handleReset = () => {
    play('button-click')
    setFilled({})
  }

  const filledCount = Object.keys(filled).length

  return (
<GameShell
  title={content.prompt ?? 'Drag the correct token into each blank'}
  onSubmit={handleSubmit}
  canSubmit={filledCount === content.blankIds.length}
  onReset={handleReset}
  engine="fill-the-blank"
>
      <GameHeader
        progress={content.blankIds.length ? filledCount / content.blankIds.length : 0}
      />

      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <p className="mb-6 rounded-lg border border-wood-border/30 bg-black/10 p-4 leading-8 text-cream">
          {segments.map((seg, i) => {
            if (seg.type === 'text') return <span key={i}>{seg.value}</span>
            const filledText = filled[seg.id]
              ? (tokenById.get(filled[seg.id])?.text ?? null)
              : null
            return (
              <DroppableZone
                key={i}
                id={`blank:${seg.id}`}
                as="span"
                className={`mx-1 inline-flex min-w-[4rem] items-center justify-center rounded-md border px-2 py-0.5 align-middle font-mono text-sm transition-colors ${
                  filledText
                    ? 'border-neon-cyan/60 bg-neon-cyan/10 text-cream shadow-glow-sm'
                    : 'border-wood-border/50 border-dashed text-cream/60'
                }`}
                activeClassName={
                  filledText ? '' : 'border-neon-violet/70 border-dashed bg-neon-violet/10 text-cream/80'
                }
              >
                {filledText ?? '    '}
              </DroppableZone>
            )
          })}
        </p>

        <div className="flex flex-wrap gap-2 rounded-lg border border-wood-border/30 bg-black/10 p-3">
          {bankTokens.map((token) => (
            <motion.div key={token.id} whileHover={{ scale: 1.03 }}>
              <DraggableItem
                id={`token:${token.id}`}
                className="rounded-md border border-wood-border/50 bg-black/20 px-3 py-1.5 font-mono text-sm text-cream hover:border-neon-cyan/60"
              >
                <MarkdownText content={token.text} />
              </DraggableItem>
            </motion.div>
          ))}
          {bankTokens.length === 0 && (
            <p className="text-xs text-cream/80">All tokens placed.</p>
          )}
        </div>
        <DragOverlay>
          {activeToken ? (
            <div className="rounded-md border border-neon-cyan/60 bg-black/20 px-3 py-1.5 font-mono text-sm text-cream shadow-glow-sm">
              <MarkdownText content={activeToken.text} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </GameShell>
  )
}

export default FillTheBlank
