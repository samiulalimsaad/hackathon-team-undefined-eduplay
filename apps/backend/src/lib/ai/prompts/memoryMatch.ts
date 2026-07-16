import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the memory-match engine (pair concepts, flip cards).
 * Output must satisfy MemoryMatchSchema (v2.0):
 *   { prompt?, pairs[{ id, a: { type, value, alt? }, b: { type, value, alt? } }],
 *     board?, timing?, scoring?, theme? }
 */
export const buildMemoryMatchPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

Create a "memory-match" exercise: a set of concept PAIRS the learner will match
by flipping cards. Return ONLY JSON with this shape:
{
  "prompt": string,
  "pairs": [
    {
      "id": string,
      "a": { "type": "text"|"emoji"|"image"|"icon", "value": string, "alt"?: string },
      "b": { "type": "text"|"emoji"|"image"|"icon", "value": string, "alt"?: string }
    }
  ],
  "board": { "columns"?: number },
  "scoring": { "basePerMatch"?: number, "comboMultiplier"?: number, "timeBonus"?: boolean, "movePenalty"?: number },
  "theme": { "cardStyle"?: "rounded"|"square"|"minimal", "matchedStyle"?: "glow"|"fade"|"scale" }
}

Rules:
- "a" and "b" are the two faces that belong together (e.g. a term and its meaning,
  an emoji and what it represents, a tag and what it renders).
- Each face has a "type": use "text" for words/phrases, "emoji" for single emoji
  characters, "image" for image URLs, "icon" for icon identifiers.
- Keep each face SHORT (a few words / a tag / a value) so it fits on a card.
- All ids must be unique.
- ${ctx.prefs.difficulty} difficulty: easy = 3 pairs, medium = 4-5, hard = 6-8.
- Pairs must be unambiguous — exactly one correct match each, no overlaps.
- Use mostly "text" type faces. Sprinkle in 1-2 "emoji" pairs for visual variety.
- Include "alt" text on image faces for accessibility.
- Set "board.columns" to a reasonable grid width (2-6), or omit for auto.
- Keep default scoring and theme values (omit them to use defaults).
`;
