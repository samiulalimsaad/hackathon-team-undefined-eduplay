import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import type { MemoryMatch } from '@eduplay/schemas'
import type { Card, GameAction, GameState, GameStatus } from '../lib/types'
import { shuffle } from '../lib/shuffle'

/** Build a shuffled deck from the content pairs. */
function buildDeck(pairs: MemoryMatch['pairs']): Card[] {
  const unshuffled = pairs.flatMap((p) => [
    { cardId: `${p.id}:a`, pairId: p.id, face: p.a },
    { cardId: `${p.id}:b`, pairId: p.id, face: p.b },
  ])
  return shuffle(unshuffled).map((card, i) => ({ ...card, position: i }))
}

function createInitialState(cards: Card[]): GameState {
  return {
    cards,
    flippedIds: [],
    matchedPairIds: new Set(),
    locked: false,
    status: 'idle',
    moves: 0,
    startTimeMs: null,
    elapsedMs: 0,
    currentCombo: 0,
    maxCombo: 0,
  }
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'FLIP_CARD': {
      if (state.locked) return state
      if (state.flippedIds.includes(action.cardId)) return state
      if (state.flippedIds.length >= 2) return state

      const card = state.cards.find((c) => c.cardId === action.cardId)
      if (!card) return state
      if (state.matchedPairIds.has(card.pairId)) return state

      const newFlipped = [...state.flippedIds, action.cardId]
      const newStatus: GameStatus =
        state.status === 'idle' ? 'playing' : state.status

      return {
        ...state,
        flippedIds: newFlipped,
        status: newStatus,
        startTimeMs: state.startTimeMs ?? performance.now(),
      }
    }
    case 'CHECK_MATCH': {
      if (state.flippedIds.length !== 2) return state

      const [aId, bId] = state.flippedIds
      const cardA = state.cards.find((c) => c.cardId === aId)
      const cardB = state.cards.find((c) => c.cardId === bId)
      if (!cardA || !cardB) return state

      if (cardA.pairId === cardB.pairId) {
        // Match found
        const newMatched = new Set(state.matchedPairIds).add(cardA.pairId)
        const newCombo = state.currentCombo + 1
        const newMax = Math.max(state.maxCombo, newCombo)
        const totalPairs = new Set(state.cards.map((c) => c.pairId)).size
        const isWon = newMatched.size === totalPairs

        return {
          ...state,
          matchedPairIds: newMatched,
          flippedIds: [],
          moves: state.moves + 1,
          currentCombo: newCombo,
          maxCombo: newMax,
          status: isWon ? 'won' : state.status,
        }
      }

      // Mismatch — lock and wait for resolve
      return {
        ...state,
        locked: true,
        currentCombo: 0,
        moves: state.moves + 1,
      }
    }
    case 'MISMATCH_RESOLVE': {
      return {
        ...state,
        flippedIds: [],
        locked: false,
      }
    }
    case 'TICK': {
      return { ...state, elapsedMs: action.elapsedMs }
    }
    case 'RESET': {
      return createInitialState(action.cards)
    }
    default:
      return state
  }
}

export interface UseGameEngineReturn {
  state: GameState
  flipCard: (cardId: string) => void
  resetGame: () => void
  progress: number
  totalPairs: number
  allMatched: boolean
}

export function useGameEngine(content: MemoryMatch): UseGameEngineReturn {
  const initialCards = useMemo(() => buildDeck(content.pairs), [content.pairs])
  const [state, dispatch] = useReducer(gameReducer, initialCards, createInitialState)
  const mismatchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const totalPairs = content.pairs.length
  const allMatched = state.matchedPairIds.size === totalPairs
  const progress = totalPairs > 0 ? state.matchedPairIds.size / totalPairs : 0

  const flipCard = useCallback(
    (cardId: string) => {
      dispatch({ type: 'FLIP_CARD', cardId })
    },
    [],
  )

  const resetGame = useCallback(() => {
    if (mismatchTimerRef.current) {
      clearTimeout(mismatchTimerRef.current)
      mismatchTimerRef.current = null
    }
    dispatch({ type: 'RESET', cards: buildDeck(content.pairs) })
  }, [content.pairs])

  // After FLIP_CARD, if 2 cards are flipped, schedule CHECK_MATCH
  useEffect(() => {
    if (state.flippedIds.length === 2 && !state.locked) {
      // Brief delay so the player can see the second card
      const timer = setTimeout(() => {
        dispatch({ type: 'CHECK_MATCH' })
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [state.flippedIds.length, state.locked])

  // After CHECK_MATCH locks (mismatch), schedule MISMATCH_RESOLVE
  useEffect(() => {
    if (state.locked && state.flippedIds.length === 2) {
      const delay = content.timing?.mismatchDelay ?? 800
      mismatchTimerRef.current = setTimeout(() => {
        dispatch({ type: 'MISMATCH_RESOLVE' })
        mismatchTimerRef.current = null
      }, delay)
      return () => {
        if (mismatchTimerRef.current) {
          clearTimeout(mismatchTimerRef.current)
        }
      }
    }
  }, [state.locked, state.flippedIds.length, content.timing?.mismatchDelay])

  return {
    state,
    flipCard,
    resetGame,
    progress,
    totalPairs,
    allMatched,
  }
}
