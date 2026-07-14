import { useState } from 'react'
import type {
  BugHunter as BugHunterContent,
  BugHunterResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'

/**
 * Bug Hunter — click the broken line. // P1 stub: functional but minimal.
 * Does NOT reveal buggyLineId; server re-validates the picked line.
 */
export function BugHunter({ content, onComplete }: GameProps<BugHunterContent>) {
  const [pickedLineId, setPickedLineId] = useState<string | null>(null)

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
      <ul className="flex flex-col gap-1">
        {content.lines.map((line) => (
          <li key={line.id}>
            <button
              type="button"
              onClick={() => setPickedLineId(line.id)}
              className={`w-full rounded-md px-3 py-2 text-left font-mono text-sm ${
                pickedLineId === line.id
                  ? 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-500'
                  : 'bg-background text-foreground hover:bg-surface-2'
              }`}
            >
              {line.code}
            </button>
          </li>
        ))}
      </ul>
    </GameShell>
  )
}

export default BugHunter
