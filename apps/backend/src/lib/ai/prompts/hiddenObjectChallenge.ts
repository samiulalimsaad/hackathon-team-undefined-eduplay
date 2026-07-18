import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the hidden-object-challenge engine (find every target
 * object hidden among decoys in a scene).
 * Output must satisfy HiddenObjectChallengeSchema:
 *   { prompt?, scene:{background,theme?}, objects:[{id,label,bounds}], targets: string[] }
 */
export const buildHiddenObjectChallengePrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep every "label" short (1-4 words).

Create a "hidden-object-challenge" exercise: a scene scattered with labeled
objects related to the topic above, where the player must find a specific
subset of them ("targets") among decoys. There is no real image — "background"
must be a rich CSS gradient string the frontend renders directly behind the
objects. Use a COMPLEX multi-layer gradient with 3+ color stops, combining
linear-gradient and radial-gradient for visual depth.

Choose a "theme" that matches the topic and drives the visual style:
- "corkboard" — objects look like pinned notes on a corkboard. Best for humanities/history topics.
- "desk" — objects look like papers/cards on a wooden desk. Best for science/study topics.
- "workshop" — objects look like labeled items on a workbench. Best for technical/coding topics.
- "shelf" — objects look like books/tags on a shelf. Best for literature/language topics.
- "chalkboard" — objects look like chalk writing on a blackboard. Best for math/physics topics.

The background gradient MUST match the chosen theme:
- "corkboard": warm brown/amber tones, e.g. "linear-gradient(135deg, #8B7355, #A0522D, #6B4226), radial-gradient(circle at 30% 70%, rgba(160,82,45,0.3) 0%, transparent 50%)"
- "desk": warm wood brown, e.g. "linear-gradient(180deg, #5C4033, #8B6914, #3E2723), radial-gradient(ellipse at 50% 0%, rgba(139,105,20,0.3) 0%, transparent 60%)"
- "workshop": cool slate/steel, e.g. "linear-gradient(135deg, #2C3E50, #34495E, #1A252F), radial-gradient(circle at 70% 30%, rgba(52,73,94,0.4) 0%, transparent 50%)"
- "shelf": warm wood tones, e.g. "linear-gradient(180deg, #4A3728, #6D4C3D, #3E2723), radial-gradient(ellipse at 50% 50%, rgba(109,76,61,0.3) 0%, transparent 60%)"
- "chalkboard": dark green/black, e.g. "linear-gradient(135deg, #1B3D2F, #2D5A3D, #142E20), radial-gradient(circle at 20% 80%, rgba(45,90,61,0.3) 0%, transparent 50%)"

Return ONLY JSON with this shape:
{
  "prompt": string,
  "scene": { "background": string, "theme": "corkboard"|"desk"|"workshop"|"shelf"|"chalkboard" },
  "objects": [ { "id": string, "label": string, "bounds": { "x": number, "y": number, "w": number, "h": number } } ],
  "targets": [ string ]
}

Rules:
- Use 8-15 "objects" total, with "targets" naming 3-6 of their ids — the rest
  are decoys the player may misclick on.
- Every object's "label" must be a term relevant to "${ctx.subtopic.name}" so
  the scene reads as an on-topic word search, not a random word list.
- "bounds.x"/"bounds.y" are the top-left corner as a percentage (0-100) of the
  scene; "bounds.w"/"bounds.h" are percentage width/height (6-18 each). Keep
  every bounds box fully inside [0,100] on both axes (x + w <= 100, y + h <= 100).
- Space objects out so their bounds do not overlap each other by more than a
  couple of percentage points — the player must be able to click each one
  individually.
- Make decoy labels topically plausible (not obviously wrong), so the player
  has to actually know which term matches the "prompt" instruction rather
  than guessing from vocabulary alone.
- Use bounds.w and bounds.h of at least 8 to ensure labels are readable.
`;
