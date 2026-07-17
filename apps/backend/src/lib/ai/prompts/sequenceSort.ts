import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the sequence-sort engine (conveyor-belt reorder puzzle).
 * Output must satisfy SequenceSortSchema:
 *   { prompt?, steps[{id,label}], correctOrder }
 */
export const buildSequenceSortPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep labels short (1-4 words). Avoid complex vocabulary.

Create a "sequence-sort" exercise: an ordered process, algorithm, or workflow
whose steps are shuffled for the player to drag back into order on a
conveyor belt. Return ONLY JSON with this shape:
{
  "prompt": string,                                 // one-line instruction
  "steps": [ { "id": string, "label": string } ],    // shuffled, 5-6 steps
  "correctOrder": [ string ]                         // step ids in the TRUE order
}

Rules:
- "correctOrder" must be a permutation of every id in "steps" (same length, no
  duplicates, no missing ids).
- "steps" must NOT already be presented in the correct order.
- Each "label" is a short imperative phrase or a single line of code/pseudocode
  describing exactly one step of the process.
- Use 5-6 steps for a balanced challenge.
`;
