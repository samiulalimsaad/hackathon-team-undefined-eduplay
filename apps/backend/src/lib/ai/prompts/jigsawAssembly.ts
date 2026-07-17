import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the jigsaw-assembly engine (drag pieces onto labeled slots).
 * Output must satisfy JigsawAssemblySchema:
 *   { prompt?, pieces[{id,label}], slots[{id,label?,acceptsPieceId}], columns? }
 */
export const buildJigsawAssemblyPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep labels short (1-4 words). Avoid complex vocabulary.

Create a "jigsaw-assembly" exercise: a set of pieces the player drags from a
tray onto labeled slots in a grid, one piece per slot. Return ONLY JSON with
this shape:
{
  "prompt": string,                                              // one-line instruction
  "pieces": [ { "id": string, "label": string } ],                // shuffled tray order, 5-6
  "slots": [ { "id": string, "label"?: string, "acceptsPieceId": string } ],
  "columns": number                                               // optional, 2-4, default 3
}

Rules:
- "pieces" and "slots" must be the SAME length and form a strict one-to-one
  mapping: every piece id must be referenced by exactly one slot's
  "acceptsPieceId", and every slot's "acceptsPieceId" must reference exactly
  one piece.
- Shuffle "pieces" so their array order gives no hint about which slot they belong to.
- Each slot's optional "label" is a short category/position caption (e.g. a
  concept name); each piece's "label" is short content matching exactly one slot's concept.
- Use 5-6 piece/slot pairs for a balanced challenge.
`;
