import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the match-connect engine (link two columns).
 * Output must satisfy MatchConnectSchema:
 *   { prompt?, left[{id,label}], right[{id,label}], solution[{leftId,rightId}] }
 */
export const buildMatchConnectPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep labels short (1-4 words). Avoid complex vocabulary.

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
- Use 5-7 pairs for a balanced challenge.
- Optionally add 1-2 extra "right" distractors (not referenced in "solution")
  to make it less trivial.
- CRITICAL: order "right" so position gives no hint about the answer — do NOT
  emit right[i] as the correct match for left[i] for most/all i. The array
  order of "right" must NOT already equal the correct-match order implied by
  "solution".
`;
