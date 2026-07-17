import type { ReactNode } from 'react'
import { GlassPanel, GameButton } from '../ui-game'
import { MarkdownText } from '../ui-game/MarkdownText'

/**
 * FROZEN engine contract. Every engine component is `(props: GameProps<T>)`.
 * `onComplete` receives the engine's RAW result (e.g. LayoutMatchResult) which
 * is POSTed to /api/score — it is NEVER a score. The server derives the score.
 */
export interface GameProps<T> {
  content: T
  onComplete: (result: unknown) => void
}

interface GameShellProps {
  title?: string
  children: ReactNode
  onSubmit: () => void
  canSubmit?: boolean
  /** Reset the current question's state back to initial. */
  onReset?: () => void
}

/**
 * Presentational chrome that every engine composes inside: title, the game area,
 * and a Submit button. Engines own their interaction; the shell owns layout.
 */
export function GameShell({
  title,
  children,
  onSubmit,
  canSubmit = true,
  onReset,
}: GameShellProps) {
  return (
    <GlassPanel glow="primary" className="p-6">
      {title && (
        <h2 className="font-display mb-4 text-lg font-bold text-cream">
          <MarkdownText content={title} />
        </h2>
      )}
      <div className="mb-6">{children}</div>
      <div className="flex justify-end gap-3">
        {onReset && (
          <GameButton variant="secondary" onClick={onReset}>
            Reset
          </GameButton>
        )}
        <GameButton variant="primary" onClick={onSubmit} disabled={!canSubmit}>
          Submit
        </GameButton>
      </div>
    </GlassPanel>
  )
}

export default GameShell
