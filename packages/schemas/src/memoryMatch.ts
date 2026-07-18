import { z } from "zod";

/**
 * Memory Match — flip cards and pair them up (category: memory / card).
 * Content contract: { prompt?, pairs, board?, timing?, scoring?, theme? }.
 * The engine builds a shuffled deck of 2*N face-down cards from `pairs`; the
 * player flips two at a time and keeps matches. The server re-derives
 * correctness from the set of matched pair ids — the deck layout and the
 * card faces are never trusted from the client.
 */

/** A card face — supports text, emoji, image URL, or icon name. */
export const CardFaceSchema = z.object({
  type: z.enum(["text", "emoji", "image", "icon"]),
  value: z.string(),
  alt: z.string().optional(),
});
export type CardFace = z.infer<typeof CardFaceSchema>;

/** One concept pair. `a` and `b` are the two faces the player must match. */
export const MemoryPairSchema = z.object({
  id: z.string(),
  a: CardFaceSchema,
  b: CardFaceSchema,
});
export type MemoryPair = z.infer<typeof MemoryPairSchema>;

/** Board layout configuration. */
export const BoardConfigSchema = z.object({
  columns: z.number().int().min(2).max(6).optional(),
});
export type BoardConfig = z.infer<typeof BoardConfigSchema>;

/** Timing configuration. */
export const TimingConfigSchema = z.object({
  /** Milliseconds to show mismatched cards before flipping back. */
  mismatchDelay: z.number().int().min(300).max(3000).default(800),
  /** Duration of the flip animation in milliseconds. */
  flipAnimationDuration: z.number().int().min(200).max(1000).default(400),
});
export type TimingConfig = z.infer<typeof TimingConfigSchema>;

/** Scoring configuration. */
export const ScoringConfigSchema = z.object({
  /** Points awarded per matched pair. */
  basePerMatch: z.number().int().default(100),
  /** Multiplier applied to each consecutive match in a streak. */
  comboMultiplier: z.number().default(1.5),
  /** Whether to award a time bonus for fast completion. */
  timeBonus: z.boolean().default(true),
  /** Points deducted per extra move above the minimum. */
  movePenalty: z.number().int().default(5),
});
export type ScoringConfig = z.infer<typeof ScoringConfigSchema>;

/** Theme / visual configuration. */
export const ThemeConfigSchema = z.object({
  cardStyle: z.enum(["rounded", "square", "minimal"]).default("rounded"),
  matchedStyle: z.enum(["glow", "fade", "scale"]).default("glow"),
});
export type ThemeConfig = z.infer<typeof ThemeConfigSchema>;

export const MemoryMatchSchema = z.object({
  prompt: z.string().optional(),
  /** At least two pairs so there is something to match. */
  pairs: z.array(MemoryPairSchema).min(2).max(18),
  board: BoardConfigSchema.optional(),
  timing: TimingConfigSchema.optional(),
  scoring: ScoringConfigSchema.optional(),
  theme: ThemeConfigSchema.optional(),
});
export type MemoryMatch = z.infer<typeof MemoryMatchSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const MemoryMatchResultSchema = z.object({
  /** The ids of the pairs the player successfully matched. */
  matchedPairIds: z.array(z.string()),
  /** Total number of moves (each pair of flips = 1 move). */
  moves: z.number().int().nonnegative(),
  /** Total elapsed time in milliseconds. */
  timeMs: z.number().nonnegative(),
  /** Maximum combo streak achieved. Hard sanity cap; the real bound (≤ pairs.length)
   *  is enforced in scoring.ts since content shape isn't known at schema-parse time. */
  comboMax: z.number().int().nonnegative().max(1000),
});
export type MemoryMatchResult = z.infer<typeof MemoryMatchResultSchema>;
