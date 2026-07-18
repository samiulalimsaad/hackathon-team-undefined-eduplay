import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the pit-stop-order engine (race car pit crew reorder).
 * Output must satisfy PitStopOrderSchema:
 *   { prompt?, steps[{id,label}], correctOrder }
 */
export const buildPitStopOrderPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep labels short (1-4 words, imperative phrases). Avoid complex vocabulary.

Create a "pit-stop-order" exercise: a race car has just pulled into the pit
and the crew must perform a sequence of steps in the correct order to get it
back on track. The player drags the shuffled steps into the correct order on
a conveyor belt, themed like a Formula-1 pit stop. Return ONLY JSON with
this shape:
{
  "prompt": string,                                 // one-line instruction
  "steps": [ { "id": string, "label": string } ],    // shuffled, 4-6 steps
  "correctOrder": [ string ]                         // step ids in the TRUE order
}

Rules:
- "correctOrder" must be a permutation of every id in "steps" (same length, no
  duplicates, no missing ids).
- "steps" must NOT already be presented in the correct order.
- Steps MUST be the actual actions a pit crew performs in order (e.g. "Loosen
  wheel nuts", "Jack up the car", "Remove old wheel", "Mount new wheel",
  "Tighten wheel nuts", "Lower the car"). Every step must be a real, necessary
  pit-stop action — never invent steps that would never happen in a real pit
  stop. The 4-6 steps must include all of: jacking up the car, removing a
  wheel, putting on a new wheel, lowering the car.
- Use 4-6 steps for a balanced challenge.
- The "prompt" should describe the scenario briefly (e.g. "The car just came
  in for a tire change — put the pit crew steps in order").
`;
