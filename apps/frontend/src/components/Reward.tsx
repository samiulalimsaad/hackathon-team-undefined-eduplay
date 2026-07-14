import type { ScoreResponse, Badge, QuizResultResponse } from '../api/useScore'

interface RewardProps {
  scoreResponse: ScoreResponse | null
  quizResult: QuizResultResponse | null
}

/** Merge badges from both phases, dedupe by name. */
function mergeBadges(a: Badge[], b: Badge[]): Badge[] {
  const seen = new Set<string>()
  const out: Badge[] = []
  for (const badge of [...a, ...b]) {
    if (!seen.has(badge.name)) {
      seen.add(badge.name)
      out.push(badge)
    }
  }
  return out
}

/** Celebratory end-of-flow summary: scores, XP and any newly unlocked badges. */
export function Reward({ scoreResponse, quizResult }: RewardProps) {
  const gameScore = scoreResponse?.score ?? 0
  const xpAwarded = quizResult?.xpAwarded ?? 0
  const totalXp = gameScore + xpAwarded

  const badges = mergeBadges(
    scoreResponse?.newBadges ?? [],
    quizResult?.newBadges ?? [],
  )

  return (
    <div className="space-y-6">
      <style>{`
        @keyframes reward-pop {
          0% { opacity: 0; transform: scale(0.6) translateY(8px); }
          60% { opacity: 1; transform: scale(1.06); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .reward-pop { animation: reward-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
      `}</style>

      <div className="rounded-2xl border border-border bg-surface/40 p-6 text-center sm:p-8">
        <div className="text-4xl">🎉</div>
        <h2 className="mt-2 text-2xl font-bold text-foreground">Nice work!</h2>
        <p className="mt-1 text-sm text-muted">
          Here's how this round went.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat label="Game score" value={gameScore} accent="text-accent" />
          <Stat
            label="Quiz"
            value={
              quizResult
                ? `${quizResult.correctCount}/${quizResult.total}`
                : '—'
            }
            accent="text-violet-400"
          />
          <Stat label="XP gained" value={`+${totalXp}`} accent="text-success" />
        </div>
      </div>

      {badges.length > 0 && (
        <div className="rounded-2xl border border-border bg-surface/40 p-6">
          <p className="mb-4 text-xs font-medium uppercase tracking-wide text-amber-400">
            New badge{badges.length > 1 ? 's' : ''} unlocked
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {badges.map((badge, i) => (
              <div
                key={badge.name}
                className="reward-pop flex items-center gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <span className="text-3xl">🏅</span>
                <div>
                  <p className="font-semibold text-foreground">{badge.name}</p>
                  <p className="text-xs text-muted">{badge.criteria}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string
  value: string | number
  accent: string
}) {
  return (
    <div className="rounded-xl border border-border bg-background/40 p-4">
      <p className={`text-2xl font-bold ${accent}`}>{value}</p>
      <p className="mt-1 text-xs uppercase tracking-wide text-muted">
        {label}
      </p>
    </div>
  )
}

export default Reward
