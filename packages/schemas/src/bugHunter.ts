import { z } from "zod";
import { CodeLanguageSchema } from "./codeAssembler.js";

/**
 * Bug Hunter (P1 / stretch) — click the broken line in a snippet.
 * STUB schema — shape may still evolve; not part of the P0 frozen contract.
 */

export const BugHunterLineSchema = z.object({
  id: z.string(),
  code: z.string(),
});
export type BugHunterLine = z.infer<typeof BugHunterLineSchema>;

export const BugHunterSchema = z.object({
  prompt: z.string().optional(),
  language: CodeLanguageSchema,
  lines: z.array(BugHunterLineSchema).min(1),
  /** Id of the line that contains the bug. */
  buggyLineId: z.string(),
  explanation: z.string().optional(),
});
export type BugHunter = z.infer<typeof BugHunterSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const BugHunterResultSchema = z.object({
  pickedLineId: z.string(),
});
export type BugHunterResult = z.infer<typeof BugHunterResultSchema>;
