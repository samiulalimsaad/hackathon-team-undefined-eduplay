import { useEffect, useMemo } from 'react'
import { ENGINE_META } from '@eduplay/schemas'
import { Modal, GameButton, AchievementCard, ParticleBurst, useCountUp } from '../../ui-game'
import { useSoundEffects } from '../../../lib/sound/useSoundEffects'
import {
  buildEngineVictoryResults,
  buildFlowRewardResults,
  type EngineVictoryInput,
  type FlowRewardInput,
} from './resultsData'

type ResultsScreenProps =
  | ({ open: boolean; mode: 'engine-victory' } & EngineVictoryInput)
  | ({ open: boolean; mode: 'flow-reward'; onClose?: () => void } & FlowRewardInput)

/**
 * Single consolidated results/victory modal — used both pre-submit, in-engine
 * (Memory Match's "you won, submit to continue") and post-submit, end-of-flow
 * (PlayFlow's final reward screen). The two source data shapes are normalized
 * internally via `buildEngineVictoryResults`/`buildFlowRewardResults`.
 */
export function ResultsScreen(props: ResultsScreenProps) {
  const { open, mode } = props
  const { play } = useSoundEffects()
  const onClose = mode === 'flow-reward' ? props.onClose : undefined

  const data = useMemo(
    () =>
      mode === 'engine-victory'
        ? buildEngineVictoryResults(props)
        : buildFlowRewardResults(props),
    [mode, props],
  )

  const displayedScore = useCountUp(data.totalScore)

  useEffect(() => {
    if (!open) return
    play('victory')
    if (data.badges.length > 0) play('achievement-unlock')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  return (
    <Modal open={open} labelledBy="results-screen-title" onClose={onClose} className="relative overflow-hidden p-6 max-h-[90vh] overflow-y-auto">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {open &&
          `${data.title}. Score: ${data.totalScore}.${
            data.badges.length
              ? ` ${data.badges.length} new badge${data.badges.length > 1 ? 's' : ''} unlocked: ${data.badges.map((b) => b.name).join(', ')}.`
              : ''
          }`}
      </div>
      <ParticleBurst active={open} />
      <div className="relative text-center">
        <div className="text-5xl" aria-hidden="true">
          {data.emoji}
        </div>
        <h2
          id="results-screen-title"
          className="font-display mt-2 text-2xl font-bold text-cream"
        >
          {data.title}
        </h2>
        <p className="mt-1 text-sm text-cream/85">{data.subtitle}</p>
      </div>

      <div className="relative mt-6 grid grid-cols-2 gap-3">
        {data.stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-wood-border/50 bg-black/20 p-3 text-center"
          >
            <p className="font-display text-lg font-bold text-cream">{stat.value}</p>
            <p className="mt-0.5 text-xs uppercase tracking-wide text-cream/85">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Per-question breakdown */}
      {data.perQuestion && data.perQuestion.length > 0 && (
        <div className="relative mt-4 rounded-xl border border-wood-border/50 bg-black/20 p-4">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-cream/85">
            Question Breakdown
          </p>
          <div className="space-y-2">
            {data.perQuestion.map((q, i) => {
              const meta = ENGINE_META[q.engine as keyof typeof ENGINE_META]
              return (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-lg border border-wood-border/30 bg-black/10 px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ${
                      q.correct
                        ? 'bg-success/20 text-success'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {q.correct ? '✓' : '✗'}
                    </span>
                    <span className="text-xs text-cream/85">
                      Q{i + 1}
                    </span>
                    {meta && (
                      <span className="text-xs text-cream/60">
                        {meta.icon} {meta.name}
                      </span>
                    )}
                  </div>
                  <span className={`text-xs font-medium ${
                    q.correct ? 'text-success' : 'text-red-400'
                  }`}>
                    {q.score} pts
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {data.breakdown && data.breakdown.length > 0 && (
        <div className="relative mt-4 rounded-xl border border-wood-border/50 bg-black/20 p-4">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-cream/85">
            Score Breakdown
          </p>
          <div className="space-y-2 text-sm">
            {data.breakdown.map((row) => (
              <div key={row.label} className="flex items-center justify-between">
                <span className="text-cream/85">{row.label}</span>
                <span
                  className={
                    row.kind === 'negative'
                      ? 'text-red-400'
                      : row.kind === 'accent'
                        ? 'text-success'
                        : 'text-cream'
                  }
                >
                  {row.kind === 'negative' ? row.value : `+${row.value}`}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 border-t border-wood-border/50 pt-2" />
        </div>
      )}

      <div className="relative mt-4 rounded-xl border border-wood-border/50 bg-black/20 p-4">
        <div className="flex items-center justify-between font-bold">
          <span className="text-cream">Total</span>
          <span className="font-display text-neon-cyan">{displayedScore}</span>
        </div>
      </div>

      {data.badges.length > 0 && (
        <div className="relative mt-4 space-y-3">
          <p className="text-xs font-medium uppercase tracking-wide text-gold">
            New badge{data.badges.length > 1 ? 's' : ''} unlocked
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {data.badges.map((badge) => (
              <AchievementCard key={badge.name} name={badge.name} criteria={badge.criteria} />
            ))}
          </div>
        </div>
      )}

      {(data.secondaryAction || data.primaryAction) && (
        <div className="relative mt-6 flex gap-3">
          {data.secondaryAction && (
            <GameButton variant="secondary" className="flex-1" onClick={data.secondaryAction.onClick}>
              {data.secondaryAction.label}
            </GameButton>
          )}
          {data.primaryAction && (
            <GameButton variant="primary" className="flex-1" onClick={data.primaryAction.onClick}>
              {data.primaryAction.label}
            </GameButton>
          )}
        </div>
      )}
    </Modal>
  )
}
