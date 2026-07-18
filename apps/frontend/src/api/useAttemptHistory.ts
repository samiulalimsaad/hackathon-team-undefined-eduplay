import useSWR from 'swr'
import { fetcher } from './client'
import type { QuestionResult } from './useScore'

export interface Attempt {
  id: string
  subtopicId: string
  subtopicName: string
  topicName: string
  engines: string[]
  questionResults?: QuestionResult[]
  aggregateScore: number
  aggregateCorrect: boolean
  xpAwarded: number
  createdAt: string
}

export interface AttemptHistoryResponse {
  attempts: Attempt[]
  total: number
}

/**
 * Fetch the current user's past attempts, newest first.
 */
export function useAttemptHistory() {
  return useSWR<AttemptHistoryResponse>('/api/history', fetcher)
}
