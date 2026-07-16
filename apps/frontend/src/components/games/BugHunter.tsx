import { useState } from 'react'
import { motion } from 'framer-motion'
import type {
  BugHunter as BugHunterContent,
  BugHunterResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { useSoundEffects } from '../../lib/sound/useSoundEffects'

/**
 * Bug Hunter — click the broken line. Does NOT reveal buggyLineId; server
 * re-validates the picked line.
 */
export function BugHunter({ content, onComplete }: GameProps<BugHunterContent>) {
  const [pickedLineId, setPickedLineId] = useState<string | null>(null)
  const { play } = useSoundEffects()

  const handleSubmit = () => {
    if (!pickedLineId) return
    const result: BugHunterResult = { pickedLineId }
    onComplete(result)
  }

  return (
    <GameShell
      title={content.prompt ?? 'Find the bug'}
      onSubmit={handleSubmit}
      canSubmit={pickedLineId !== null}
    >
      <ul className="flex flex-col gap-1.5">
        {content.lines.map((line) => {
          const isPicked = pickedLineId === line.id
          return (
            <li key={line.id}>
              <motion.button
                type="button"
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => {
                  play('button-click')
                  setPickedLineId(line.id)
                }}
                className={`w-full rounded-md border px-3 py-2 text-left font-mono text-sm transition-colors ${
                  isPicked
                    ? 'border-red-500/60 bg-red-500/15 text-red-300 shadow-[0_0_16px_0_rgba(239,68,68,0.35)]'
                    : 'border-border bg-background/60 text-foreground hover:border-neon-cyan/50 hover:bg-surface-2'
                }`}
              >
                {line.code}
              </motion.button>
            </li>
          )
        })}
      </ul>
    </GameShell>
  )
}

export default BugHunter
