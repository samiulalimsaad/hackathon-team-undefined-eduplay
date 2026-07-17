import { z } from "zod";

/**
 * Fill the Blank — drag tokens from a bank into blanks inside a template.
 * Content contract (FROZEN): { template, blankIds, tokenBank, solution }.
 * `template` embeds explicit `{{blankId}}` markers (not positional) so
 * rendering never depends on array order. The server re-derives correctness
 * by comparing the player's submitted blank->token map to `solution`.
 */

export const BlankTokenSchema = z.object({
  id: z.string(),
  text: z.string(),
});
export type BlankToken = z.infer<typeof BlankTokenSchema>;

export const FillTheBlankSchema = z.object({
  prompt: z.string().optional(),
  /** Template text with blank markers, e.g. "The {{b1}} property sets flex {{b2}}." */
  template: z.string(),
  /** Ordered list of blank ids referenced by the template's {{...}} markers. */
  blankIds: z.array(z.string()).min(1),
  /** Token bank shown to the player — correct tokens plus distractors, pre-shuffled. */
  tokenBank: z.array(BlankTokenSchema).min(2),
  /** The correct token id for each blank id. */
  solution: z.record(z.string(), z.string()),
});
export type FillTheBlank = z.infer<typeof FillTheBlankSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const FillTheBlankResultSchema = z.object({
  /** blankId -> tokenId the player placed there. Unfilled blanks omitted. */
  filled: z.record(z.string(), z.string()),
});
export type FillTheBlankResult = z.infer<typeof FillTheBlankResultSchema>;
