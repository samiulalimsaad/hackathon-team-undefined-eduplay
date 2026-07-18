import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the circuit-wire engine (link components to outputs on a
 * circuit board). Output must satisfy CircuitWireSchema:
 *   { prompt?, left[{id,label}], right[{id,label}], solution[{leftId,rightId}] }
 */
export const buildCircuitWirePrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep labels short (1-4 words). Avoid complex vocabulary.

Create a "circuit-wire" exercise: an electronics circuit board where the
player drags a wire from each component on the left to its matching output
value / function on the right. The whole experience is themed like wiring a
real circuit. Return ONLY JSON with this shape:
{
  "prompt": string,                                  // one-line instruction
  "left":  [ { "id": string, "label": string } ],    // components (e.g. "Resistor R1")
  "right": [ { "id": string, "label": string } ],    // outputs / values / functions
  "solution": [ { "leftId": string, "rightId": string } ]  // the correct wiring
}

Rules:
- Every leftId/rightId in "solution" must exist in "left"/"right" respectively.
- Provide exactly one correct right item per left item (a bijection).
- Frame the left side as CIRCUIT COMPONENTS (resistors, LEDs, gates, sensors,
  HTML elements, CSS properties, JS functions — whatever fits the topic) and
  the right side as their OUTPUT / VALUE / EFFECT (e.g. "Limits current",
  "Lights up green", "Returns true"). Both sides must read as if they belong
  on a real circuit diagram.
- Labels must be SHORT (1-4 words).
- Use 5-7 pairs for a balanced challenge.
- Optionally add 1-2 extra "right" distractors (not referenced in "solution")
  to make it less trivial.
- CRITICAL: order "right" so position gives no hint about the answer — do NOT
  emit right[i] as the correct match for left[i] for most/all i. The array
  order of "right" must NOT already equal the correct-match order implied by
  "solution".
- The "prompt" should describe the wiring task (e.g. "Wire each component to
  its output on the breadboard").
`;
