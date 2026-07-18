import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the layout-match engine (CSS Flexbox puzzle).
 * Output must satisfy LayoutMatchSchema:
 *   { prompt?, boxes[{id,label?,color?}], target:{style}, allowedProps[{prop,values[]}], solution }
 */
export const buildLayoutMatchPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep labels short (1-4 words). Avoid complex vocabulary.

Create a CSS Flexbox "layout-match" puzzle. Return ONLY JSON with this shape:
{
  "prompt": string,                       // one-line instruction to the player
  "boxes": [ { "id": string, "label"?: string, "color"?: string } ],   // 2-4 boxes
  "target": { "style": { <flexProp>: string } },   // the goal layout
  "allowedProps": [ { "prop": <flexProp>, "values": [string, ...] } ], // player-editable props
  "solution": { <flexProp>: string }      // the winning prop->value map
}

Rules:
- <flexProp> is one of: "flexDirection", "justifyContent", "alignItems", "flexWrap", "gap".
- "solution" must exactly reproduce the visual described by "target".
- Every prop in "solution" must appear in "allowedProps", and each of its "values"
  must include the correct value plus a few plausible distractors.
- Use 2-3 editable props for a balanced challenge.

Vary the puzzle each time — do NOT default to the "safest" example:
- Mix "flexDirection" between "row" and "column" across puzzles instead of always leaving it row.
- Do NOT always pick "justifyContent: center" + "alignItems: center" as the target — only use
  centering when it genuinely fits the topic/labels. Rotate through other combos too
  (e.g. "space-between", "space-around", "flex-start", "flex-end", "stretch", "wrap").
- Vary the box count across the 2-4 range instead of always using the minimum.
`;
