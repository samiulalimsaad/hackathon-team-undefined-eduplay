import { z } from "zod";

/**
 * Code Assembler — drag shuffled code lines into the correct order.
 * Content contract (FROZEN): { language, shuffledLines, correctOrder }.
 * The engine renders `shuffledLines` as draggable rows; the player orders them.
 * The server compares the player's ordered line ids to `correctOrder`.
 */

export const CodeLanguageSchema = z.enum(["html", "css", "javascript"]);
export type CodeLanguage = z.infer<typeof CodeLanguageSchema>;

export const ShuffledLineSchema = z.object({
  id: z.string(),
  code: z.string(),
});
export type ShuffledLine = z.infer<typeof ShuffledLineSchema>;

export const CodeAssemblerSchema = z.object({
  prompt: z.string().optional(),
  language: CodeLanguageSchema,
  shuffledLines: z.array(ShuffledLineSchema).min(2),
  /** Ordered list of line ids that forms the correct program. */
  correctOrder: z.array(z.string()).min(2),
});
export type CodeAssembler = z.infer<typeof CodeAssemblerSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const CodeAssemblerResultSchema = z.object({
  /** Line ids in the order the player arranged them. */
  order: z.array(z.string()).min(2),
});
export type CodeAssemblerResult = z.infer<typeof CodeAssemblerResultSchema>;
