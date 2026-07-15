import { z } from "zod";

/**
 * Memory Match — flip cards and pair them up (category: memory / card).
 * Content contract: { prompt?, pairs }. The engine builds a shuffled deck of
 * 2*N face-down cards from `pairs` (each pair contributes an "a" card and a "b"
 * card sharing the pair id); the player flips two at a time and keeps matches.
 * The server re-derives correctness from the set of matched pair ids — the deck
 * layout and the a/b faces are never trusted from the client.
 */

/** One concept pair. `a` and `b` are the two faces the player must match. */
export const MemoryPairSchema = z.object({
  id: z.string(),
  a: z.string(),
  b: z.string(),
});
export type MemoryPair = z.infer<typeof MemoryPairSchema>;

export const MemoryMatchSchema = z.object({
  prompt: z.string().optional(),
  /** At least two pairs so there is something to match. */
  pairs: z.array(MemoryPairSchema).min(2),
});
export type MemoryMatch = z.infer<typeof MemoryMatchSchema>;

/** Raw result the client submits (never a score) — server re-validates.
 * The ids of the pairs the player successfully matched. */
export const MemoryMatchResultSchema = z.object({
  matchedPairIds: z.array(z.string()),
});
export type MemoryMatchResult = z.infer<typeof MemoryMatchResultSchema>;
