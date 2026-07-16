import { useEffect, useMemo } from 'react'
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
  | ({ open: boolean; mode: 'flow-reward' } & FlowRewardInput)

/**
 * Single consolidated results/victory modal — used both pre-submit, in-engine
 * (Memory Match's "you won, submit to continue") and post-submit, end-of-flow
 * (PlayFlow's final reward screen). The two source data shapes are normalized
 * internally via `buildEngineVictoryResults`/`buildFlowRewardResults`.
 */
export function ResultsScreen(props: ResultsScreenProps) {
  const { open, mode } = props
  const { play } = useSoundEffects()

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
    <Modal open={open} labelledBy="results-screen-title" className="relative overflow-hidden p-6">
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
          className="font-display mt-2 text-2xl font-bold text-foreground"
        >
          {data.title}
        </h2>
        <p className="mt-1 text-sm text-muted">{data.subtitle}</p>
      </div>

      <div className="relative mt-6 grid grid-cols-2 gap-3">
        {data.stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-border bg-background/40 p-3 text-center"
          >
            <p className="font-display text-lg font-bold text-foreground">{stat.value}</p>
            <p className="mt-0.5 text-xs uppercase tracking-wide text-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="relative mt-4 rounded-xl border border-border bg-background/40 p-4">
        {data.breakdown && data.breakdown.length > 0 && (
          <>
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted">
              Score Breakdown
            </p>
            <div className="space-y-2 text-sm">
              {data.breakdown.map((row) => (
                <div key={row.label} className="flex items-center justify-between">
                  <span className="text-muted">{row.label}</span>
                  <span
                    className={
                      row.kind === 'negative'
                        ? 'text-red-400'
                        : row.kind === 'accent'
                          ? 'text-success'
                          : 'text-foreground'
                    }
                  >
                    {row.kind === 'negative' ? row.value : `+${row.value}`}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-2 border-t border-border pt-2" />
          </>
        )}
        <div className="flex items-center justify-between font-bold">
          <span className="text-foreground">Total</span>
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

      <div className="relative mt-6 flex gap-3">
        {data.secondaryAction && (
          <GameButton variant="secondary" className="flex-1" onClick={data.secondaryAction.onClick}>
            {data.secondaryAction.label}
          </GameButton>
        )}
        <GameButton variant="primary" className="flex-1" onClick={data.primaryAction.onClick}>
          {data.primaryAction.label}
        </GameButton>
      </div>
    </Modal>
  )
}
