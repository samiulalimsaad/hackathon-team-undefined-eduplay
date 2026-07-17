import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the fill-the-blank engine (drag tokens into blanks).
 * Output must satisfy FillTheBlankSchema:
 *   { prompt?, template, blankIds, tokenBank[{id,text}], solution }
 */
export const buildFillTheBlankPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep labels short (1-4 words). Avoid complex vocabulary.

Create a "fill-the-blank" exercise: a sentence or short code snippet with a
few blanks the player fills by dragging tokens from a bank. Return ONLY JSON
with this shape:
{
  "prompt": string,                                   // one-line instruction
  "template": string,                                 // text with {{blankId}} markers
  "blankIds": [ string ],                              // every blank id used in "template"
  "tokenBank": [ { "id": string, "text": string } ],   // correct tokens + distractors, shuffled
  "solution": { "<blankId>": "<tokenId>" }             // the correct token per blank
}

Rules:
- Every id in "blankIds" must appear exactly once in "template" as "{{id}}".
- Every key in "solution" must be one of "blankIds", and every value must be a
  "tokenBank" id.
- "tokenBank" must include the correct token for every blank PLUS 1-3 plausible
  distractor tokens, in shuffled order.
- Keep each token's "text" short — a word, short code identifier, or short phrase.
- Use 2-4 blanks for a balanced challenge.
`;
