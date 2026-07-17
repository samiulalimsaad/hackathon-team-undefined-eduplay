export const SCORE_LABELS = [
  'Needs Attention',
  'Developing',
  'Meets Expectation',
  'Very Good',
  'Exceptional',
] as const

/** Map a 1-5 self-evaluation score to its reference-scale label. */
export function getScoreLabel(score: number): string {
  return SCORE_LABELS[score - 1] ?? 'Unknown'
}
