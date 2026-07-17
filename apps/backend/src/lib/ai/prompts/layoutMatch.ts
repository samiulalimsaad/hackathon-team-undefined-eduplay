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
`;
