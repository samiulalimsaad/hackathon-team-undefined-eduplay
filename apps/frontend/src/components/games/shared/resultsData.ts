import type { ScoreBreakdown } from '../memory-match/lib/types'
import type { Badge, QuizResultResponse, ScoreResponse } from '../../../api/useScore'

export interface ResultRow {
  label: string
  value: number
  kind?: 'accent' | 'negative'
}

export interface ResultsData {
  title: string
  subtitle: string
  emoji: string
  stats: { label: string; value: string | number }[]
  breakdown?: ResultRow[]
  totalScore: number
  badges: { name: string; criteria: string }[]
  primaryAction: { label: string; onClick: () => void }
  secondaryAction?: { label: string; onClick: () => void }
}

export interface EngineVictoryInput {
  moves: number
  totalPairs: number
  elapsedFormatted: string
  maxCombo: number
  score: ScoreBreakdown
  onPlayAgain: () => void
  onSubmit: () => void
}

/** Normalizes Memory Match's pre-submit, client-computed victory data. */
export function buildEngineVictoryResults(input: EngineVictoryInput): ResultsData {
  const { moves, totalPairs, elapsedFormatted, maxCombo, score, onPlayAgain, onSubmit } = input
  const breakdown: ResultRow[] = [{ label: 'Matches', value: score.matchPoints }]
  if (score.comboBonus > 0) breakdown.push({ label: 'Combo bonus', value: score.comboBonus, kind: 'accent' })
  if (score.timeBonus > 0) breakdown.push({ label: 'Time bonus', value: score.timeBonus, kind: 'accent' })
  if (score.movePenalty > 0) breakdown.push({ label: 'Move penalty', value: -score.movePenalty, kind: 'negative' })

  return {
    title: 'All Matched!',
    subtitle: 'Great memory — you found every pair.',
    emoji: '🎉',
    stats: [
      { label: 'Moves', value: moves },
      { label: 'Time', value: elapsedFormatted },
      { label: 'Best Streak', value: `${maxCombo}x` },
      { label: 'Pairs', value: `${totalPairs}/${totalPairs}` },
    ],
    breakdown,
    totalScore: score.total,
    badges: [],
    primaryAction: { label: 'Submit', onClick: onSubmit },
    secondaryAction: { label: 'Play Again', onClick: onPlayAgain },
  }
}

export interface FlowRewardInput {
  scoreResponse: ScoreResponse | null
  quizResult: QuizResultResponse | null
  onContinue: () => void
}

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

/** Normalizes PlayFlow's post-submit, server-authoritative reward data. */
export function buildFlowRewardResults(input: FlowRewardInput): ResultsData {
  const { scoreResponse, quizResult, onContinue } = input
  const gameScore = scoreResponse?.score ?? 0
  const xpAwarded = quizResult?.xpAwarded ?? 0
  const totalXp = gameScore + xpAwarded
  const badges = mergeBadges(scoreResponse?.newBadges ?? [], quizResult?.newBadges ?? [])

  return {
    title: 'Nice work!',
    subtitle: "Here's how this round went.",
    emoji: '🎉',
    stats: [
      { label: 'Game score', value: gameScore },
      {
        label: 'Quiz',
        value: quizResult ? `${quizResult.correctCount}/${quizResult.total}` : '—',
      },
      { label: 'XP gained', value: `+${totalXp}` },
    ],
    totalScore: totalXp,
    badges,
    primaryAction: { label: 'Back to topics', onClick: onContinue },
  }
}
