import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the match-connect engine (link two columns).
 * Output must satisfy MatchConnectSchema:
 *   { prompt?, left[{id,label}], right[{id,label}], solution[{leftId,rightId}] }
 */
export const buildMatchConnectPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

Create a "match-connect" exercise: two columns the learner links together. Return
ONLY JSON with this shape:
{
  "prompt": string,                                  // one-line instruction
  "left":  [ { "id": string, "label": string } ],    // items to connect FROM
  "right": [ { "id": string, "label": string } ],    // items to connect TO
  "solution": [ { "leftId": string, "rightId": string } ]  // the correct links
}

Rules:
- Every leftId/rightId in "solution" must exist in "left"/"right" respectively.
- Provide exactly one correct right item per left item (a bijection).
- Labels must be SHORT (a term, a value, a short phrase).
- ${ctx.prefs.difficulty} difficulty: easy = 3 pairs, medium = 4-5, hard = 6+.
- Optionally add 1-2 extra "right" distractors (not referenced in "solution")
  for medium/hard to make it less trivial.
`;
