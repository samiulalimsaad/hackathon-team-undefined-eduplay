import { Link } from '@tanstack/react-router'
import { useProfile } from '../api/useProfile'
import { useSelfEvaluation } from '../api/useSelfEvaluation'
import { QUESTIONS } from '../components/SelfEvaluationForm'
import { getScoreLabel } from '../lib/selfEvalLabels'
import { GameButton, GlassPanel, XPBar } from '../components/ui-game'

const HUB_LINKS = [
  {
    to: '/growth',
    icon: '📈',
    label: 'Personal Growth',
    description: 'Track your progress and find focus areas',
    glow: 'accent',
  },
  {
    to: '/history',
    icon: '🕓',
    label: 'History',
    description: 'Review your past attempts',
    glow: 'primary',
  },
  {
    to: '/settings',
    icon: '⚙️',
    label: 'Settings',
    description: 'Preferences and self-evaluation',
    glow: 'gold',
  },
] as const

/** Student identity + at-a-glance snapshot: XP/level, badges, current self-evaluation. */
export function Profile() {
  const { data: profile, isLoading: profileLoading } = useProfile()
  const { data: selfEvalData, isLoading: selfEvalLoading } = useSelfEvaluation()

  if (profileLoading || selfEvalLoading) {
    return <p className="animate-pulse text-sm text-muted">Loading…</p>
  }

  const user = profile?.user
  const badges = profile?.badges ?? []
  const selfEvaluation = selfEvalData?.selfEvaluation ?? null

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          Profile
        </h1>
        <p className="text-sm text-muted">Who you are as a learner, at a glance.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {HUB_LINKS.map((link) => (
          <Link key={link.to} to={link.to} className="group block">
            <GlassPanel
              glow={link.glow}
              className="flex h-full items-start gap-3 p-4 transition-transform duration-150 group-hover:-translate-y-0.5 group-focus-visible:-translate-y-0.5"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/20 text-lg"
                aria-hidden="true"
              >
                {link.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-1">
                  <span className="font-display text-sm font-bold text-cream">
                    {link.label}
                  </span>
                  <span
                    className="text-cream/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-cream"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </span>
                <span className="mt-0.5 block text-xs text-cream/70">
                  {link.description}
                </span>
              </span>
            </GlassPanel>
          </Link>
        ))}
      </div>

      <GlassPanel className="space-y-4 p-6">
        <div>
          <p className="font-display text-lg font-semibold text-cream">
            {user?.name ?? 'Student'}
          </p>
          {user?.email && <p className="text-xs text-cream/70">{user.email}</p>}
        </div>
        <XPBar xp={user?.xp ?? 0} level={user?.level ?? 1} />
      </GlassPanel>

      <div className="space-y-1">
        <h2 className="font-display text-xl font-bold tracking-tight text-foreground">
          Badges
        </h2>
      </div>
      {badges.length === 0 ? (
        <p className="text-sm text-muted">
          No badges yet — keep playing to earn your first one.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {badges.map((badge) => (
            <GlassPanel key={badge.name} className="flex items-center gap-3 p-4">
              <span className="text-3xl" aria-hidden="true">
                🏅
              </span>
              <div>
                <p className="font-display font-semibold text-cream">
                  {badge.name}
                </p>
                <p className="text-xs text-cream/85">{badge.criteria}</p>
              </div>
            </GlassPanel>
          ))}
        </div>
      )}

      <div className="space-y-1">
        <h2 className="font-display text-xl font-bold tracking-tight text-foreground">
          Self-Evaluation
        </h2>
        <p className="text-sm text-muted">
          How you rated yourself last time you checked in.
        </p>
      </div>

      {selfEvaluation === null ? (
        <GlassPanel className="space-y-3 p-6">
          <p className="text-sm text-cream/85">
            You haven't completed a self-evaluation yet.
          </p>
          <Link to="/settings">
            <GameButton variant="primary">Complete self-evaluation</GameButton>
          </Link>
        </GlassPanel>
      ) : (
        <>
          <GlassPanel className="divide-y divide-wood-border/40 p-5">
            {QUESTIONS.map((q) => {
              const score = selfEvaluation[q.key]
              return (
                <div
                  key={q.key}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <span className="text-sm text-cream">{q.question}</span>
                  <span className="font-display shrink-0 rounded-full border-2 border-wood-border bg-gradient-to-b from-wood-light to-wood px-2.5 py-0.5 text-xs font-bold text-cream">
                    {score} · {getScoreLabel(score)}
                  </span>
                </div>
              )
            })}
          </GlassPanel>
          <div className="flex justify-end">
            <Link to="/settings">
              <GameButton variant="secondary">Edit self-evaluation</GameButton>
            </Link>
          </div>
        </>
      )}
    </div>
  )
}

export default Profile
