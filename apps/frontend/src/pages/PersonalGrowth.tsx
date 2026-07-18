import { Link } from '@tanstack/react-router'
import { useAttemptHistory } from '../api/useAttemptHistory'
import { useSelfEvaluation } from '../api/useSelfEvaluation'
import { BackLink } from '../components/BackLink'
import { QUESTIONS } from '../components/SelfEvaluationForm'
import { getScoreLabel } from '../lib/selfEvalLabels'
import { GlassPanel, PlaqueButton, ProgressRing } from '../components/ui-game'

/** Deeper "know where you are" view: per-axis self-eval breakdown + learning activity stats. */
export function PersonalGrowth() {
  const { data: selfEvalData, isLoading: selfEvalLoading } = useSelfEvaluation()
  const {
    data: historyData,
    error: historyError,
    isLoading: historyLoading,
  } = useAttemptHistory()

  if (selfEvalLoading || historyLoading) {
    return <p className="animate-pulse text-sm text-muted">Loading…</p>
  }

  const selfEvaluation = selfEvalData?.selfEvaluation ?? null
  const attempts = historyData?.attempts ?? []

  const totalAttempts = attempts.length
  const avgScore =
    totalAttempts === 0
      ? 0
      : Math.round(
          attempts.reduce((sum, a) => sum + a.aggregateScore, 0) / totalAttempts,
        )
  const daysPlayed = new Set(
    attempts.map((a) => new Date(a.createdAt).toDateString()),
  ).size
  const totalXp = attempts.reduce((sum, a) => sum + a.xpAwarded, 0)

  const focusAxis =
    selfEvaluation === null
      ? null
      : QUESTIONS.reduce((lowest, q) =>
          selfEvaluation[q.key] < selfEvaluation[lowest.key] ? q : lowest,
        )

  return (
    <div className="mx-auto max-w-2xl space-y-6 pt-4 pb-16">
      <BackLink to="/profile" label="Back to Profile" />
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Personal Growth
        </h1>
        <p className="text-sm text-muted">
          Find your own problem areas and track how you're progressing.
        </p>
      </div>

      {selfEvaluation === null ? (
        <GlassPanel className="space-y-3 p-6">
          <p className="text-sm text-cream/85">
            Complete a self-evaluation to see your growth breakdown.
          </p>
          <div className="pt-4">
            <Link to="/settings">
              <PlaqueButton>Complete self-evaluation</PlaqueButton>
            </Link>
          </div>
        </GlassPanel>
      ) : (
        <>
          {focusAxis && (
            <GlassPanel className="space-y-1 border-gold/40 bg-gold/10 p-5 shadow-glow-gold">
              <p className="font-display text-sm font-bold text-gold">
                Focus area: {focusAxis.question}
              </p>
              <p className="text-xs text-cream/85">
                This is your lowest-scoring axis right now — a good place to
                spend extra attention.
              </p>
            </GlassPanel>
          )}

          <div className="space-y-4">
            {QUESTIONS.map((q) => {
              const score = selfEvaluation[q.key]
              const description = q.levels.find((l) => l.score === score)
                ?.description
              return (
                <GlassPanel key={q.key} className="flex gap-4 p-5">
                  <ProgressRing progress={score / 5} size={56} strokeWidth={5}>
                    <span className="font-display text-sm font-bold text-cream">
                      {score}/5
                    </span>
                  </ProgressRing>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-cream">
                      {q.question}
                    </p>
                    <p className="text-xs font-semibold text-cream/70">
                      {getScoreLabel(score)}
                    </p>
                    {description && (
                      <p className="text-xs text-cream/85">{description}</p>
                    )}
                  </div>
                </GlassPanel>
              )
            })}
          </div>
        </>
      )}

      <div className="space-y-1">
        <h2 className="font-display text-xl font-bold tracking-tight text-foreground">
          Learning Activity
        </h2>
      </div>

      {historyError ? (
        <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          Failed to load activity.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <GlassPanel className="space-y-1 p-4 text-center">
            <p className="font-display text-2xl font-bold text-cream">
              {totalAttempts}
            </p>
            <p className="text-xs text-cream/70">Attempts</p>
          </GlassPanel>
          <GlassPanel className="space-y-1 p-4 text-center">
            <p className="font-display text-2xl font-bold text-cream">
              {avgScore}%
            </p>
            <p className="text-xs text-cream/70">Avg score</p>
          </GlassPanel>
          <GlassPanel className="space-y-1 p-4 text-center">
            <p className="font-display text-2xl font-bold text-cream">
              {daysPlayed}
            </p>
            <p className="text-xs text-cream/70">Days played</p>
          </GlassPanel>
          <GlassPanel className="space-y-1 p-4 text-center">
            <p className="font-display text-2xl font-bold text-cream">
              {totalXp}
            </p>
            <p className="text-xs text-cream/70">XP earned</p>
          </GlassPanel>
        </div>
      )}

      {attempts.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-display text-sm font-bold text-foreground">
            Recent attempts
          </h3>
          <div className="space-y-2">
            {attempts.slice(0, 5).map((attempt) => (
              <GlassPanel
                key={attempt.id}
                className="flex items-center justify-between gap-4 px-5 py-3"
              >
                <span className="flex flex-col text-cream">
                  <span className="font-medium">{attempt.subtopicName}</span>
                  <span className="text-xs text-cream/70">
                    {new Date(attempt.createdAt).toLocaleDateString()}
                  </span>
                </span>
                <span className="font-display tabular-nums text-neon-cyan">
                  {attempt.aggregateScore}%
                </span>
              </GlassPanel>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default PersonalGrowth
