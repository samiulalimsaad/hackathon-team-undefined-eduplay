import useSWR from 'swr'
import { fetcher } from './client'

export interface ProfileUser {
  id: string
  name?: string
  email?: string
  xp: number
  level: number
}

export interface ProfileBadge {
  name: string
  criteria: string
}

export interface ProfileResponse {
  user: ProfileUser
  badges: ProfileBadge[]
}

/**
 * Fetch the current user's profile.
 * NOTE: backend may not expose GET /api/me yet — this hook just typechecks for
 * now; wire the endpoint in the vertical-slice session.
 */
export function useProfile() {
  return useSWR<ProfileResponse>('/api/me', fetcher)
}
