import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { panelUnlock } from '../../lib/motion/variants'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { Tree, type TreeNode } from './Tree'
import { cn } from './cn'

export interface TopicMapNode {
  id: string
  label: string
  icon: string
  locked: boolean
  completed: boolean
  progress: number
  subtopics: TreeNode[]
}

interface TopicMapProps {
  topics: TopicMapNode[]
  onLeafSelect: (node: TreeNode) => void
}

const ROW = 100 // viewBox units per row; node positions derive from this, no DOM measurement needed

/** Jungle level-map: topics as a zig-zag trail of node markers, tap to reveal subtopics. */
export function TopicMap({ topics, onLeafSelect }: TopicMapProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const reducedMotion = useReducedMotion()
  const { play } = useSoundEffects()

  const points = topics.map((topic, i) => ({
    x: i % 2 === 0 ? 28 : 72,
    y: i * ROW + ROW / 2,
  }))

  const expandedTopic = topics.find((t) => t.id === expandedId)

  return (
    <div className="space-y-6">
      <div
        className="relative mx-auto w-full max-w-md"
        style={{ height: `${topics.length * 12}rem` }}
      >
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox={`0 0 100 ${topics.length * ROW}`}
          preserveAspectRatio="none"
          aria-hidden
        >
          {points.slice(1).map((point, i) => {
            const prev = points[i]
            const nextTopic = topics[i + 1]
            const stroke = nextTopic.completed
              ? 'rgb(var(--gold))'
              : nextTopic.locked
                ? 'rgb(var(--cream) / 0.15)'
                : 'rgb(var(--neon-cyan) / 0.5)'
            return (
              <line
                key={nextTopic.id}
                x1={prev.x}
                y1={prev.y}
                x2={point.x}
                y2={point.y}
                stroke={stroke}
                strokeWidth={1.2}
                strokeDasharray="3 3"
                vectorEffect="non-scaling-stroke"
              />
            )
          })}
        </svg>

        {topics.map((topic, i) => {
          const point = points[i]
          const expanded = expandedId === topic.id
          return (
            <button
              key={topic.id}
              type="button"
              aria-expanded={expanded}
              disabled={topic.locked}
              onClick={() => {
                if (topic.locked) return
                play('button-click')
                setExpandedId(expanded ? null : topic.id)
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${point.x}%`, top: `${(point.y / (topics.length * ROW)) * 100}%` }}
            >
              <motion.span
                className={cn(
                  'flex h-20 w-20 flex-col items-center justify-center rounded-full border-4 text-3xl',
                  topic.locked
                    ? 'cursor-not-allowed border-wood-border/40 bg-black/20 opacity-40'
                    : topic.completed
                      ? 'border-gold bg-gradient-to-br from-gold/30 to-gold/10 shadow-glow-gold'
                      : cn(
                          'border-neon-cyan bg-gradient-to-br from-neon-cyan/30 to-neon-cyan/10',
                          expanded && 'shadow-glow',
                        ),
                )}
                animate={
                  !topic.locked && !topic.completed && !reducedMotion
                    ? { boxShadow: ['0 0 0px rgb(var(--neon-cyan) / 0)', '0 0 18px rgb(var(--neon-cyan) / 0.65)', '0 0 0px rgb(var(--neon-cyan) / 0)'] }
                    : undefined
                }
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              >
                {topic.locked ? '🔒' : topic.completed ? '✓' : topic.icon}
              </motion.span>
              <span className="mt-2 block max-w-[6.5rem] text-center font-display text-xs font-bold text-cream/85">
                {topic.label}
              </span>
              <span className="block text-center text-[10px] text-cream/50">
                {Math.round(topic.progress * 100)}%
              </span>
            </button>
          )
        })}
      </div>

      <AnimatePresence mode="wait">
        {expandedTopic && (
          <motion.div
            key={expandedTopic.id}
            variants={panelUnlock}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="rounded-2xl border-2 border-wood-border bg-gradient-to-b from-wood-light to-wood p-4"
          >
            <div className="mb-3 flex items-center gap-2">
              <span className="text-lg">{expandedTopic.icon}</span>
              <h3 className="font-display text-base font-bold text-cream">
                {expandedTopic.label}
              </h3>
            </div>
            <Tree nodes={expandedTopic.subtopics} onLeafSelect={onLeafSelect} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
