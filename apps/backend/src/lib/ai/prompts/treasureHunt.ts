import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the treasure-hunt engine (read clues, tap the matching
 * hotspot on a scene, in order for "sequential" mode or any order for "free").
 * Output must satisfy TreasureHuntSchema:
 *   { prompt?, scene:{background,theme?}, clues:[{id,clueText,hotspot:{x,y},order?,hintText}], mode }
 */
export const buildTreasureHuntPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep "clueText" and "hintText" short (under 20 words each).

Create a "treasure-hunt" exercise: a scene with several hidden clues about
"${ctx.subtopic.name}", each revealed by tapping its hotspot. There is no real
image — "scene.background" must be a CSS gradient string the frontend renders
directly (e.g. "linear-gradient(135deg, #1e293b, #334155)"). Return ONLY JSON
with this shape:
{
  "prompt": string,                                    // one-line instruction
  "scene": {
    "background": string,                              // CSS gradient the frontend renders directly
    "theme": "corkboard" | "desk" | "workshop" | "shelf" | "chalkboard"
                                                      // MUST be one of these five values — the
                                                      // frontend uses it to pick a texture overlay
                                                      // and a themed frame for the scene
  },
  "clues": [
    {
      "id": string,
      "clueText": string,                              // a fact/definition the player reads once found
      "hotspot": { "x": number, "y": number },          // percentage (0-100) position in the scene
      "order": number,                                  // 1-based required find order (sequential mode only)
      "hintText": string                                // shown if the player asks for a hint
    }
  ],
  "mode": "sequential" | "free"
}

Rules:
- Use 3-6 clues. Space "hotspot" x/y values at least 15 percentage points
  apart from each other on both axes so the tap targets don't overlap.
- If "mode" is "sequential", every clue must have a distinct "order" from 1
  to the number of clues (no repeats, no gaps) reflecting the one correct
  find order (e.g. simplest concept first, most advanced last). If "mode" is
  "free", omit "order" entirely on every clue.
- Each "clueText" should teach one specific fact about "${ctx.subtopic.name}"
  so the whole hunt reads as a mini lesson once all clues are found in order.
- "hintText" must point at the clue's hotspot without giving away the fact
  itself (e.g. "Check near the top-right corner", not the answer).
- Choose "mode": "sequential" when the clues build on each other conceptually
  (e.g. steps of a process); choose "free" when they're independent facts.
- Pick "scene.theme" from the five allowed values to match the topic's
  setting (e.g. "chalkboard" for a classroom lesson, "workshop" for a
  science topic, "library" should map to "corkboard" or "shelf").
`;
