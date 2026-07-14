import useSWR from 'swr'
import type { Preferences } from '@eduplay/schemas'
import { fetcher, postJson } from './client'

/** Shape returned by GET /api/preferences. */
export interface PreferencesResponse {
  preferences: Preferences | null
  onboarded: boolean
}

/** Read this user's saved preferences (+ onboarded flag). */
export function usePreferences() {
  return useSWR<PreferencesResponse>('/api/preferences', fetcher)
}

/** Save (upsert) preferences. First save marks the user onboarded. */
export function savePreferences(
  prefs: Preferences,
): Promise<PreferencesResponse> {
  return postJson<PreferencesResponse>('/api/preferences', prefs, 'PUT')
}
