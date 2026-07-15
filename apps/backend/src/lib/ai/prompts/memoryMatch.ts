import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the memory-match engine (pair concepts, flip cards).
 * Output must satisfy MemoryMatchSchema:
 *   { prompt?, pairs[{ id, a, b }] }
 */
export const buildMemoryMatchPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

Create a "memory-match" exercise: a set of concept PAIRS the learner will match
by flipping cards. Return ONLY JSON with this shape:
{
  "prompt": string,                 // one-line instruction to the player
  "pairs": [ { "id": string, "a": string, "b": string } ]  // each is a matching pair
}

Rules:
- "a" and "b" are the two faces that belong together (e.g. a term and its meaning,
  a tag and what it renders, a property and its effect). Keep each face SHORT
  (a few words / a tag / a value) so it fits on a card.
- All ids must be unique.
- ${ctx.prefs.difficulty} difficulty: easy = 3 pairs, medium = 4-5, hard = 6-8.
- Pairs must be unambiguous — exactly one correct match each, no overlaps.
`;
