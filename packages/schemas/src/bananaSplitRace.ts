import { z } from "zod";

/**
 * Banana Split Race — answer questions quickly to push a monkey down a jungle
 * race track. Each correct answer adds `bananasPerCorrect` to the runner's
 * score; each wrong answer subtracts `bananasPerWrong`. Reaching the
 * `finishLine` (or beyond) ends the race early. The server re-derives the
 * final score and which answers were correct from the player's submitted
 * `answers` map.
 */

export const BananaChoiceSchema = z.object({
  id: z.string(),
  text: z.string(),
});
export type BananaChoice = z.infer<typeof BananaChoiceSchema>;

export const BananaQuestionSchema = z.object({
  id: z.string(),
  question: z.string(),
  choices: z.array(BananaChoiceSchema).min(2).max(4),
  correctChoiceId: z.string(),
});
export type BananaQuestion = z.infer<typeof BananaQuestionSchema>;

export const BananaSplitRaceSchema = z.object({
  prompt: z.string().optional(),
  questions: z.array(BananaQuestionSchema).min(5).max(8),
  /** Total bananas needed to cross the finish line. */
  finishLine: z.number().int().positive().default(10),
  /** Bananas added to the runner for each correct answer. */
  bananasPerCorrect: z.number().int().positive().default(2),
  /** Bananas subtracted for each wrong answer. */
  bananasPerWrong: z.number().int().nonnegative().default(1),
});
export type BananaSplitRace = z.infer<typeof BananaSplitRaceSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const BananaSplitRaceResultSchema = z.object({
  /** Map of questionId -> chosen choiceId (one entry per question the player answered). */
  answers: z.record(z.string(), z.string()),
  /** Total elapsed time in ms (used for time-bonus scoring). */
  timeMs: z.number().int().nonnegative(),
});
export type BananaSplitRaceResult = z.infer<typeof BananaSplitRaceResultSchema>;
