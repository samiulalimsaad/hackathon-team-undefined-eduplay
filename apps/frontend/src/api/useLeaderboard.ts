import useSWR from 'swr'
import { fetcher } from './client'

export interface LeaderboardEntry {
  userId: string
  displayName: string
  score: number
  level: number
  isGuest: boolean
}

export interface LeaderboardResponse {
  leaderboard: LeaderboardEntry[]
}

/** Fetch the global leaderboard. */
export function useLeaderboard() {
  return useSWR<LeaderboardResponse>('/api/leaderboard', fetcher)
}
