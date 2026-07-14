import { useLeaderboard } from '../api/useLeaderboard'

/** Global leaderboard: ranked list of players by XP. */
export function Leaderboard() {
  const { data, error, isLoading } = useLeaderboard()

  if (isLoading) {
    return (
      <p className="animate-pulse text-sm text-muted">Loading leaderboard…</p>
    )
  }

  if (error) {
    return (
      <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
        Failed to load leaderboard.
      </p>
    )
  }

  const rows = data?.leaderboard ?? []

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold tracking-tight text-foreground">
        Leaderboard
      </h2>

      {rows.length === 0 ? (
        <p className="text-sm text-muted">No scores yet — be the first!</p>
      ) : (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-surface/40">
          {rows.map((row, i) => (
            <li
              key={row.userId}
              className="flex items-center justify-between gap-4 px-6 py-3"
            >
              <span className="flex items-center gap-3 text-foreground">
                <span className="w-6 text-right font-mono text-muted">
                  #{i + 1}
                </span>
                <span className="truncate">{row.userId}</span>
              </span>
              <span className="flex items-center gap-4">
                <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs text-muted">
                  Lv {row.level}
                </span>
                <span className="font-mono text-accent">{row.score}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Leaderboard
