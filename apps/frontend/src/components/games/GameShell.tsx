import type { ReactNode } from 'react'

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
    <div className="rounded-2xl border border-border bg-surface/40 p-6">
      {title && (
        <h2 className="mb-4 text-lg font-medium text-foreground">{title}</h2>
      )}
      <div className="mb-6">{children}</div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit}
          className="rounded-xl bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary active:bg-primary disabled:cursor-not-allowed disabled:opacity-40"
        >
          Submit
        </button>
      </div>
    </div>
  )
}

export default GameShell
