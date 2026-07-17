import { useState } from 'react'
import { motion } from 'framer-motion'
import type {
  MatchConnect as MatchConnectContent,
  MatchConnectResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { GameHeader } from './shared'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'
import { MarkdownText } from '../ui-game/MarkdownText'

/**
 * Match & Connect — link each left item to a right item (REAL).
 * Click a left item to select it, then click a right item to connect them.
 * `solution` is NEVER revealed; the server compares the submitted connection set.
 * Content is shuffled server-side before delivery.
 * This component does NOT compute a score.
 */
export function MatchConnect({
  content,
  onComplete,
}: GameProps<MatchConnectContent>) {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null)
  // One right per left (leftId -> rightId).
  const [links, setLinks] = useState<Record<string, string>>({})
  const { play } = useSoundEffects()

  const rightLabel = (id: string) =>
    content.right.find((r) => r.id === id)?.label ?? ''

  const allLinked = Object.keys(links).length === content.left.length

  const handleLeftClick = (leftId: string) => {
    play('button-click')
    setSelectedLeft((cur) => (cur === leftId ? null : leftId))
  }

  const handleRightClick = (rightId: string) => {
    if (!selectedLeft) return
    play('match-success')
    setLinks((prev) => ({ ...prev, [selectedLeft]: rightId }))
    setSelectedLeft(null)
  }

  const handleSubmit = () => {
    const result: MatchConnectResult = {
      connections: Object.entries(links).map(([leftId, rightId]) => ({
        leftId,
        rightId,
      })),
    }
    onComplete(result)
  }

  const handleReset = () => {
    play('button-click')
    setLinks({})
    setSelectedLeft(null)
  }

  return (
    <GameShell
      title={content.prompt ?? 'Connect each item on the left to its match'}
      onSubmit={handleSubmit}
      onReset={handleReset}
      canSubmit={allLinked}
    >
      <GameHeader
        progress={content.left.length ? Object.keys(links).length / content.left.length : 0}
      />

      <div className="grid grid-cols-2 gap-6">
        {/* Left column — click to select */}
        <ul className="flex flex-col gap-2">
          {content.left.map((item) => {
            const linkedTo = links[item.id]
            const isSelected = selectedLeft === item.id
            return (
              <li key={item.id}>
                <motion.button
                  type="button"
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleLeftClick(item.id)}
                  className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                    isSelected
                      ? 'border-neon-violet bg-neon-violet/20 text-cream shadow-glow-sm'
                      : 'border-wood-border/50 bg-black/20 text-cream hover:bg-black/10'
                  }`}
                >
                  <span className="font-medium"><MarkdownText content={item.label} /></span>
                  {linkedTo && (
                    <span className="mt-1 block text-xs text-success">
                      → {rightLabel(linkedTo)}
                    </span>
                  )}
                </motion.button>
              </li>
            )
          })}
        </ul>

        {/* Right column — click to connect the selected left item */}
        <ul className="flex flex-col gap-2">
          {content.right.map((item) => {
            const isUsed = Object.values(links).includes(item.id)
            return (
              <li key={item.id}>
                <motion.button
                  type="button"
                  whileHover={selectedLeft ? { x: -2 } : undefined}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleRightClick(item.id)}
                  disabled={!selectedLeft}
                  className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                    isUsed
                      ? 'border-success/50 bg-success/20 text-cream shadow-glow-accent'
                      : 'border-wood-border/50 bg-black/20 text-cream hover:bg-black/10'
                  }`}
                >
                  <MarkdownText content={item.label} />
                </motion.button>
              </li>
            )
          })}
        </ul>
      </div>
      <p className="mt-4 text-center text-xs text-cream/85">
        {selectedLeft
          ? 'Now pick its match on the right'
          : `${Object.keys(links).length} / ${content.left.length} connected — pick a left item`}
      </p>
    </GameShell>
  )
}

export default MatchConnect
