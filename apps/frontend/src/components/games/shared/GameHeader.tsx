import { ProgressRing } from '../../ui-game'

export interface GameHeaderStat {
  label: string
  value: string | number
}

interface GameHeaderProps {
  /** Formatted elapsed time (e.g. "01:23"). Omit for engines with no timer concept. */
  elapsedFormatted?: string
  /** 0-1. Omit for engines with no completion-progress concept. */
  progress?: number
  /** Extra stats (e.g. moves, attempts) — engine-specific, all optional. */
  stats?: GameHeaderStat[]
}

/** Shared game HUD header — timer, progress ring, and arbitrary stat chips. Reused by every engine. */
export function GameHeader({ elapsedFormatted, progress, stats }: GameHeaderProps) {
  const hasAny =
    elapsedFormatted !== undefined || progress !== undefined || !!stats?.length
  if (!hasAny) return null

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border/60 bg-surface/60 px-4 py-2.5 backdrop-blur-md">
      {elapsedFormatted !== undefined && (
        <div className="flex items-center gap-2">
          <svg
            className="h-4 w-4 text-neon-cyan"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
          <span
            className="text-sm font-medium tabular-nums text-foreground"
            aria-label={`Time elapsed: ${elapsedFormatted}`}
            role="timer"
          >
            {elapsedFormatted}
          </span>
        </div>
      )}

      {stats?.map((stat) => (
        <div
          key={stat.label}
          className="text-sm text-muted"
          aria-live="polite"
          aria-atomic="true"
        >
          <span className="font-semibold text-foreground">{stat.value}</span>{' '}
          {stat.label}
        </div>
      ))}

      {progress !== undefined && (
        <div className="flex items-center gap-2">
          <ProgressRing progress={progress} size={28} strokeWidth={3} />
          <span className="text-xs tabular-nums text-muted">
            {Math.round(progress * 100)}%
          </span>
        </div>
      )}
    </div>
  )
}
