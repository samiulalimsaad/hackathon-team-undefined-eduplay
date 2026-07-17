import type { CareerItemSuggestion, CareerSubtopicSuggestion } from '@eduplay/schemas'
import { fetcher } from './client'

/**
 * Imperative (non-SWR) suggestion fetchers for the Grow Career wizard.
 * Deliberately NOT bound to a live SWR key and NOT wrapped in a debounce
 * hook — search is explicit-button/Enter-triggered only, to keep AI
 * generation call volume down. Callers (store actions) invoke these only
 * on submit, never on keystroke.
 */

export function fetchCareerItemSuggestions(
  query: string,
): Promise<{ items: CareerItemSuggestion[] }> {
  return fetcher(`/api/career/suggest-items?q=${encodeURIComponent(query)}`)
}

export function fetchCareerSubtopicSuggestions(
  itemName: string,
  query: string,
): Promise<{ subtopics: CareerSubtopicSuggestion[] }> {
  return fetcher(
    `/api/career/suggest-subtopics?item=${encodeURIComponent(itemName)}&q=${encodeURIComponent(query)}`,
  )
}
