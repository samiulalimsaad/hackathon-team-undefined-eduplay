import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the sequence-builder engine (predict runtime behavior).
 * Output must satisfy SequenceBuilderSchema:
 *   { prompt?, codeSnippet, language, steps[{id,text}], correctOrder }
 */
export const buildSequenceBuilderPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep labels short (1-4 words). Avoid complex vocabulary.

Create a "sequence-builder" exercise: a short code snippet whose runtime
behavior (console output, execution order, callback/event order) the learner
must predict. Return ONLY JSON with this shape:
{
  "prompt": string,                                // one-line instruction
  "codeSnippet": string,                            // the code, multi-line ok
  "language": string,                               // e.g. "javascript"
  "steps": [ { "id": string, "text": string } ],    // shuffled — one per event
  "correctOrder": [ string ]                        // step ids in the TRUE order
}

Rules:
- "correctOrder" must be a permutation of every id in "steps" (same length, no
  duplicates, no missing ids).
- Each step's "text" must describe exactly one observable event (a single
  console.log output, a single function call, a single callback firing, etc.),
  short and unambiguous.
- The snippet's actual behavior (loops, closures, promises/async, setTimeout,
  event order) must genuinely produce "correctOrder" — do not fabricate an
  order that contradicts how the language executes.
- Use 5-6 steps. Prefer snippets that make a common misconception concrete
  (e.g. var vs let in loops, sync vs async ordering, event bubbling order).
- Keep the snippet under ~12 lines.
`;
