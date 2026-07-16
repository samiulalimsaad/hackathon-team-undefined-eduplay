import type { ReactNode } from 'react'
import { GlassPanel, GameButton } from '../ui-game'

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
}: GameShellProps) {
  return (
    <GlassPanel glow="primary" className="p-6">
      {title && (
        <h2 className="font-display mb-4 text-lg font-bold text-foreground">
          {title}
        </h2>
      )}
      <div className="mb-6">{children}</div>
      <div className="flex justify-end">
        <GameButton variant="primary" onClick={onSubmit} disabled={!canSubmit}>
          Submit
        </GameButton>
      </div>
    </GlassPanel>
  )
}

export default GameShell
