import { useCallback, useMemo } from 'react'
import type { ScoringConfig } from '@eduplay/schemas'
import type { ScoreBreakdown } from '../lib/types'

const DEFAULT_SCORING: Required<ScoringConfig> = {
  basePerMatch: 100,
  comboMultiplier: 1.5,
  timeBonus: true,
  movePenalty: 5,
}

interface UseScoreCalculatorParams {
  scoring?: ScoringConfig
  totalPairs: number
}

interface UseScoreCalculatorReturn {
  calculate: (params: {
    matchedCount: number
    moves: number
    timeMs: number
    maxCombo: number
  }) => ScoreBreakdown
}

/** Computes score breakdown from game stats. Pure — no side effects. */
export function useScoreCalculator({
  scoring,
  totalPairs,
}: UseScoreCalculatorParams): UseScoreCalculatorReturn {
  const config = useMemo(
    () => ({ ...DEFAULT_SCORING, ...scoring }),
    [scoring],
  )

  const calculate = useCallback(
    ({
      matchedCount,
      moves,
      timeMs,
      maxCombo,
    }: {
      matchedCount: number
      moves: number
      timeMs: number
      maxCombo: number
    }): ScoreBreakdown => {
      // Match points: base per matched pair
      const matchPoints = matchedCount * config.basePerMatch

      // Combo bonus: sum of streak bonuses
      // A streak of N gives: base * (multiplier^0 + multiplier^1 + ... + multiplier^(N-1))
      let comboBonus = 0
      if (maxCombo > 1) {
        for (let i = 0; i < maxCombo; i++) {
          comboBonus += config.basePerMatch * Math.pow(config.comboMultiplier, i)
        }
        comboBonus -= config.basePerMatch // don't double-count the base
      }

      // Time bonus: 10 points per second under par (par = 10s per pair)
      const parMs = totalPairs * 10_000
      const timeBonus =
        config.timeBonus && timeMs < parMs
          ? Math.round(((parMs - timeMs) / 1000) * 10)
          : 0

      // Move penalty: penalty per extra move above minimum
      const perfectMoves = totalPairs
      const extraMoves = Math.max(0, moves - perfectMoves)
      const movePenalty = extraMoves * config.movePenalty

      const total = Math.max(
        0,
        Math.round(matchPoints + comboBonus + timeBonus - movePenalty),
      )

      return {
        matchPoints: Math.round(matchPoints),
        comboBonus: Math.round(comboBonus),
        timeBonus,
        movePenalty,
        total,
      }
    },
    [config, totalPairs],
  )

  return { calculate }
}
