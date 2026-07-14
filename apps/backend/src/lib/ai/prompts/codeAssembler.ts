import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the code-assembler engine (order shuffled code lines).
 * Output must satisfy CodeAssemblerSchema:
 *   { prompt?, language, shuffledLines[{id,code}], correctOrder[string] }
 */
export const buildCodeAssemblerPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

Create a "code-assembler" exercise: a short valid snippet whose lines are
shuffled for the player to reorder. Return ONLY JSON with this shape:
{
  "prompt": string,                 // one-line instruction
  "language": "html" | "css" | "javascript",
  "shuffledLines": [ { "id": string, "code": string } ],  // presented out of order
  "correctOrder": [string, ...]     // line ids in the correct sequence
}

Rules:
- Every id in "correctOrder" must exist in "shuffledLines", and vice versa.
- "shuffledLines" order must NOT already be the correct order.
- ${ctx.prefs.difficulty} difficulty: easy = 3-4 lines, medium = 5-6, hard = 7+.
- Keep the snippet self-contained and idiomatic for the chosen language.
`;
