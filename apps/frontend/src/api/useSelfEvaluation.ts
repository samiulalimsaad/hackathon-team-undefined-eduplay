import useSWR from 'swr'
import { fetcher, postJson } from './client'
import type { SelfEvaluation } from '@eduplay/schemas'

export interface SelfEvaluationResponse {
  selfEvaluation: SelfEvaluation | null
}

/**
 * Fetch the current user's self-evaluation scores.
 */
export function useSelfEvaluation() {
  return useSWR<SelfEvaluationResponse>('/api/self-evaluation', fetcher)
}

/**
 * Save (upsert) the user's self-evaluation scores.
 */
export function saveSelfEvaluation(scores: SelfEvaluation) {
  return postJson<SelfEvaluationResponse>('/api/self-evaluation', scores, 'PUT')
}
