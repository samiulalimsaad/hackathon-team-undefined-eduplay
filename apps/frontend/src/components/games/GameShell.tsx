import { useState } from 'react'
import type { ReactNode } from 'react'
import type { Engine } from '@eduplay/schemas'
import { GlassPanel, GameButton } from '../ui-game'
import { MarkdownText } from '../ui-game/MarkdownText'
import { HowToPlayModal } from './HowToPlayModal'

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
  /** Engine slug — enables the info (How to Play) button. */
  engine?: Engine
  /** Optional extra action button rendered between Reset and Submit (e.g. PathConnect's "Check"). */
  secondaryAction?: { label: string; onClick: () => void; disabled?: boolean }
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
  engine,
  secondaryAction,
}: GameShellProps) {
  const [infoOpen, setInfoOpen] = useState(false)

  return (
    <GlassPanel glow="primary" className="p-4 sm:p-6">
      {title && (
        <div className="mb-4 flex items-center gap-2">
          <h2 className="font-display text-lg font-bold text-cream">
            <MarkdownText content={title} />
          </h2>
          {engine && (
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label="How to play"
              title="How to play"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-wood-border/50 bg-black/20 text-sm text-cream/70 transition-colors hover:bg-black/30 hover:text-cream"
            >
              i
            </button>
          )}
        </div>
      )}
      <div className="mb-6">{children}</div>
      <div className="flex justify-end gap-3">
        {onReset && (
          <GameButton variant="secondary" onClick={onReset}>
            Reset
          </GameButton>
        )}
        {secondaryAction && (
          <GameButton
            variant="secondary"
            onClick={secondaryAction.onClick}
            disabled={secondaryAction.disabled}
          >
            {secondaryAction.label}
          </GameButton>
        )}
        <GameButton variant="primary" onClick={onSubmit} disabled={!canSubmit}>
          Submit
        </GameButton>
      </div>
      {engine && (
        <HowToPlayModal
          engine={engine}
          open={infoOpen}
          onClose={() => setInfoOpen(false)}
        />
      )}
    </GlassPanel>
  )
}

export default GameShell
