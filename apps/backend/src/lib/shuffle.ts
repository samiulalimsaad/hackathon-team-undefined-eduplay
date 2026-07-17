/**
 * Fisher-Yates shuffle — returns a new array with randomized order.
 * Used to shuffle AI-generated content server-side before sending to the client,
 * so position never hints at the answer regardless of AI output order.
 */
export function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
