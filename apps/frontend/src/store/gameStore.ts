import { create } from 'zustand'
import type { Engine } from '@eduplay/schemas'

/** Phases of the play loop: play the game -> read learn card -> quiz -> done. */
export type GamePhase = 'play' | 'learn' | 'quiz' | 'done'

interface GameState {
  subtopicId: string | null
  engine: Engine | null
  phase: GamePhase
  /** Raw engine result (e.g. LayoutMatchResult) — never a score. */
  result: unknown
  setPhase: (phase: GamePhase) => void
  setResult: (result: unknown) => void
  startGame: (subtopicId: string, engine: Engine) => void
  reset: () => void
}

const initial = {
  subtopicId: null as string | null,
  engine: null as Engine | null,
  phase: 'play' as GamePhase,
  result: undefined as unknown,
}

export const useGameStore = create<GameState>((set) => ({
  ...initial,
  setPhase: (phase) => set({ phase }),
  setResult: (result) => set({ result }),
  startGame: (subtopicId, engine) =>
    set({ subtopicId, engine, phase: 'play', result: undefined }),
  reset: () => set({ ...initial }),
}))
