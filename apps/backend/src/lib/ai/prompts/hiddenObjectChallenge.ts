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
must be a rich CSS gradient string the frontend renders directly behind the
objects. Use a COMPLEX multi-layer gradient with 3+ color stops, combining
linear-gradient and radial-gradient for visual depth (e.g.
"linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #0f3460 70%, #1a1a2e 100%),
radial-gradient(ellipse at 20% 80%, rgba(15,52,96,0.5) 0%, transparent 60%)").
The background should have enough visual texture that the semi-transparent
object cards blend into it. Return ONLY JSON with this shape:
{
  "prompt": string,                                    // one-line instruction naming what to find
  "scene": { "background": string },                   // complex multi-layer CSS gradient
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
- The "background" gradient MUST use at least 3 color stops and should combine
  linear-gradient with radial-gradient for a rich, textured look. Avoid flat
  single-color or simple 2-stop gradients.
`;
