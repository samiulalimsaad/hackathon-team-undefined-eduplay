import type { CardFace } from '@eduplay/schemas'

/** Internal card representation after shuffling. */
export interface Card {
  cardId: string
  pairId: string
  face: CardFace
  /** Index position on the board (0-based). */
  position: number
}

export type GameStatus = 'idle' | 'playing' | 'won'

export interface GameState {
  cards: Card[]
  flippedIds: string[]
  matchedPairIds: Set<string>
  locked: boolean
  status: GameStatus
  moves: number
  startTimeMs: number | null
  elapsedMs: number
  currentCombo: number
  maxCombo: number
}

export type GameAction =
  | { type: 'FLIP_CARD'; cardId: string }
  | { type: 'CHECK_MATCH' }
  | { type: 'MISMATCH_RESOLVE' }
  | { type: 'TICK'; elapsedMs: number }
  | { type: 'GAME_WON' }
  | { type: 'RESET'; cards: Card[] }

export interface ScoreBreakdown {
  matchPoints: number
  comboBonus: number
  timeBonus: number
  movePenalty: number
  total: number
}
