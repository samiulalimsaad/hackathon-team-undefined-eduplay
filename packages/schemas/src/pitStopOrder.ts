import { z } from "zod";

/**
 * Pit Stop Order — drag shuffled pit-crew steps into the correct order so the
 * race car can get back on track. A racing-flavored re-skin of sequence-sort:
 * same data shape, race-themed content, and a car-finish line payoff on submit.
 * Content contract (FROZEN): { steps, correctOrder }.
 * The server re-derives correctness by comparing the player's submitted order
 * to `correctOrder`.
 */

export const PitStopStepSchema = z.object({
  id: z.string(),
  label: z.string(),
});
export type PitStopStep = z.infer<typeof PitStopStepSchema>;

export const PitStopOrderSchema = z.object({
  prompt: z.string().optional(),
  steps: z.array(PitStopStepSchema).min(4).max(6),
  /** Ordered step ids representing the correct pit-stop sequence. */
  correctOrder: z.array(z.string()).min(4),
});
export type PitStopOrder = z.infer<typeof PitStopOrderSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const PitStopOrderResultSchema = z.object({
  order: z.array(z.string()).min(4),
});
export type PitStopOrderResult = z.infer<typeof PitStopOrderResultSchema>;
