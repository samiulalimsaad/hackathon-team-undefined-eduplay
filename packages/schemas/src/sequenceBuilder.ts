import { z } from "zod";

/**
 * Sequence Builder — predict runtime behavior (category: puzzle / logic).
 * Content contract: { prompt?, codeSnippet, language, steps, correctOrder }. The
 * engine shows the snippet and shuffled `steps` (what happens, e.g. console output
 * lines or execution events); the player reorders them into the order they occur.
 * The server compares the player's order to `correctOrder`. Distinct from
 * code-assembler (which reorders source lines/syntax) — this reorders behavior.
 */

/** One shuffled step describing an observable event (output/execution). */
export const SequenceStepSchema = z.object({
  id: z.string(),
  text: z.string(),
});
export type SequenceStep = z.infer<typeof SequenceStepSchema>;

export const SequenceBuilderSchema = z.object({
  prompt: z.string().optional(),
  codeSnippet: z.string(),
  language: z.string().default("javascript"),
  /** Shuffled steps the player must reorder. */
  steps: z.array(SequenceStepSchema).min(5).max(8),
  /** The correct order of step ids. */
  correctOrder: z.array(z.string()).min(5),
});
export type SequenceBuilder = z.infer<typeof SequenceBuilderSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const SequenceBuilderResultSchema = z.object({
  order: z.array(z.string()),
});
export type SequenceBuilderResult = z.infer<typeof SequenceBuilderResultSchema>;
