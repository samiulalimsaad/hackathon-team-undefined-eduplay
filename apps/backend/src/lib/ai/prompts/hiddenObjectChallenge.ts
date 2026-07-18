import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the hidden-object-challenge engine (find every target
 * object hidden among decoys in a scene).
 * Output must satisfy HiddenObjectChallengeSchema:
 *   { prompt?, scene:{background}, objects:[{id,label,bounds}], targets: string[] }
 */
export const buildHiddenObjectChallengePrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep every "label" short (1-4 words).

Create a "hidden-object-challenge" exercise: a scene scattered with labeled
objects related to the topic above, where the player must find a specific
subset of them ("targets") among decoys. There is no real image — "background"
must be a CSS gradient string the frontend renders directly behind the
objects (e.g. "linear-gradient(135deg, #1e293b, #334155)"). Return ONLY JSON
with this shape:
{
  "prompt": string,                                    // one-line instruction naming what to find
  "scene": { "background": string },                   // CSS gradient/color, not a real image URL
  "objects": [ { "id": string, "label": string, "bounds": { "x": number, "y": number, "w": number, "h": number } } ],
  "targets": [ string ]                                // subset of object ids the player must find
}

Rules:
- Use 8-15 "objects" total, with "targets" naming 3-6 of their ids — the rest
  are decoys the player may misclick on.
- Every object's "label" must be a term relevant to "${ctx.subtopic.name}" so
  the scene reads as an on-topic word search, not a random word list.
- "bounds.x"/"bounds.y" are the top-left corner as a percentage (0-100) of the
  scene; "bounds.w"/"bounds.h" are percentage width/height (5-15 each). Keep
  every bounds box fully inside [0,100] on both axes (x + w <= 100, y + h <= 100).
- Space objects out so their bounds do not overlap each other by more than a
  couple of percentage points — the player must be able to click each one
  individually.
- Make decoy labels topically plausible (not obviously wrong), so the player
  has to actually know which term matches the "prompt" instruction rather
  than guessing from vocabulary alone.
`;
