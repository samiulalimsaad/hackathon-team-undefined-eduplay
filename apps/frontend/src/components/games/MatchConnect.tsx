import { useState } from 'react'
import type {
  MatchConnect as MatchConnectContent,
  MatchConnectResult,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'

/**
 * Match & Connect — link each left item to a right item (REAL).
 * Click a left item to select it, then click a right item to connect them.
 * `solution` is NEVER revealed; the server compares the submitted connection set.
 * This component does NOT compute a score.
 */
export function MatchConnect({
  content,
  onComplete,
}: GameProps<MatchConnectContent>) {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null)
  // One right per left (leftId -> rightId).
  const [links, setLinks] = useState<Record<string, string>>({})

  const rightLabel = (id: string) =>
    content.right.find((r) => r.id === id)?.label ?? ''

  const allLinked = Object.keys(links).length === content.left.length

  const handleLeftClick = (leftId: string) => {
    setSelectedLeft((cur) => (cur === leftId ? null : leftId))
  }

  const handleRightClick = (rightId: string) => {
    if (!selectedLeft) return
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

  return (
    <GameShell
      title={content.prompt ?? 'Connect each item on the left to its match'}
      onSubmit={handleSubmit}
      canSubmit={allLinked}
    >
      <div className="grid grid-cols-2 gap-6">
        {/* Left column — click to select */}
        <ul className="flex flex-col gap-2">
          {content.left.map((item) => {
            const linkedTo = links[item.id]
            const isSelected = selectedLeft === item.id
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleLeftClick(item.id)}
                  className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                    isSelected
                      ? 'border-primary bg-primary/15 text-foreground ring-1 ring-primary'
                      : 'border-border bg-background text-foreground hover:bg-surface'
                  }`}
                >
                  <span className="font-medium">{item.label}</span>
                  {linkedTo && (
                    <span className="mt-1 block text-xs text-emerald-300">
                      → {rightLabel(linkedTo)}
                    </span>
                  )}
                </button>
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
                <button
                  type="button"
                  onClick={() => handleRightClick(item.id)}
                  disabled={!selectedLeft}
                  className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                    isUsed
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-foreground'
                      : 'border-border bg-background text-foreground hover:bg-surface'
                  }`}
                >
                  {item.label}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <p className="mt-4 text-center text-xs text-muted">
        {selectedLeft
          ? 'Now pick its match on the right'
          : `${Object.keys(links).length} / ${content.left.length} connected — pick a left item`}
      </p>
    </GameShell>
  )
}

export default MatchConnect
