import { create } from 'zustand'
import type { Engine } from '@eduplay/schemas'
import type { ScoreResponse } from '../api/useScore'

/** Phases of the play loop: play the game -> read learn card -> quiz -> done. */
export type GamePhase = 'play' | 'learn' | 'quiz' | 'done'

interface GameState {
  subtopicId: string | null
  engine: Engine | null
  phase: GamePhase
  /** Raw engine result (e.g. LayoutMatchResult) — never a score. */
  result: unknown
  /** Server's /api/score response — holds learnCard/quiz/newBadges for later phases. */
  scoreResponse: ScoreResponse | null
  setPhase: (phase: GamePhase) => void
  setResult: (result: unknown) => void
  setScoreResponse: (scoreResponse: ScoreResponse | null) => void
  startGame: (subtopicId: string, engine: Engine) => void
  reset: () => void
}

const initial = {
  subtopicId: null as string | null,
  engine: null as Engine | null,
  phase: 'play' as GamePhase,
  result: undefined as unknown,
  scoreResponse: null as ScoreResponse | null,
}

export const useGameStore = create<GameState>((set) => ({
  ...initial,
  setPhase: (phase) => set({ phase }),
  setResult: (result) => set({ result }),
  setScoreResponse: (scoreResponse) => set({ scoreResponse }),
  startGame: (subtopicId, engine) =>
    set({
      subtopicId,
      engine,
      phase: 'play',
      result: undefined,
      scoreResponse: null,
    }),
  reset: () => set({ ...initial }),
}))
