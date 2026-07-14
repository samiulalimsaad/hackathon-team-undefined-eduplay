import useSWR from 'swr'
import { fetcher } from './client'

export interface Subtopic {
  id: string
  name: string
  order: number
  /** Game categories this subtopic can present (engine is chosen per play). */
  categories: string[]
  completed: boolean
  bestScore: number
  locked: boolean
}

export interface Topic {
  id: string
  name: string
  slug: string
  subtopics: Subtopic[]
}

export interface TopicsResponse {
  topics: Topic[]
}

/** Fetch all topics with their subtopics + per-user progress. */
export function useTopics() {
  return useSWR<TopicsResponse>('/api/topics', fetcher)
}
