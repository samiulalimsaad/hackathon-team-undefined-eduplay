import { z } from "zod";

/**
 * Sequence Sort — drag-to-reorder puzzle (conveyor-belt UI).
 * Content contract (FROZEN): { steps, correctOrder }.
 * Steps are presented pre-shuffled; the player drags them into order along a
 * horizontal belt. The server re-derives correctness by comparing the
 * player's submitted order to `correctOrder`.
 */

export const SequenceSortStepSchema = z.object({
  id: z.string(),
  label: z.string(),
});
export type SequenceSortStep = z.infer<typeof SequenceSortStepSchema>;

export const SequenceSortSchema = z.object({
  prompt: z.string().optional(),
  steps: z.array(SequenceSortStepSchema).min(5).max(8),
  /** Ordered step ids representing the correct sequence. */
  correctOrder: z.array(z.string()).min(5),
});
export type SequenceSort = z.infer<typeof SequenceSortSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const SequenceSortResultSchema = z.object({
  order: z.array(z.string()).min(5),
});
export type SequenceSortResult = z.infer<typeof SequenceSortResultSchema>;
