import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the swap-pairs engine (click-to-swap grid puzzle).
 * Output must satisfy SwapPairsSchema:
 *   { prompt?, tiles[{id,content}], correctOrder }
 */
export const buildSwapPairsPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep labels short (1-4 words). Avoid complex vocabulary.

Create a "swap-pairs" exercise: a grid of tiles the player must rearrange by
clicking two tiles at a time to swap their positions, until every tile sits in
its correct spot. Return ONLY JSON with this shape:
{
  "prompt": string,                                    // one-line instruction
  "tiles": [ { "id": string, "content": string } ],     // SCRAMBLED order, 5-9 tiles
  "correctOrder": [ string ]                            // tile ids in the TRUE order
}

Rules:
- "correctOrder" must be a permutation of every id in "tiles" (same length, no
  duplicates, no missing ids).
- "tiles" must be presented in a SCRAMBLED order that does NOT equal "correctOrder".
- Keep each "content" short (a single word, short phrase, or short code token) —
  tiles render as small squares in a grid.
- Use 5-9 tiles; counts like 6 or 9 lay out most cleanly in a grid.
`;
