/** Calculate optimal grid columns based on card count and viewport. */
export function calculateColumns(
  pairCount: number,
  explicitColumns?: number,
): number {
  if (explicitColumns) return explicitColumns
  const total = pairCount * 2
  if (total <= 4) return 2
  if (total <= 8) return 4
  if (total <= 12) return 4
  if (total <= 20) return 5
  return 6
}

/** Calculate the CSS grid template columns string. */
export function gridTemplate(columns: number): string {
  return `repeat(${columns}, minmax(0, 1fr))`
}
