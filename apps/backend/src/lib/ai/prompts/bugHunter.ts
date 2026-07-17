import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the bug-hunter engine (click the broken line).
 * Output must satisfy BugHunterSchema:
 *   { prompt?, language, lines[{id,code}], buggyLineId, explanation? }
 */
export const buildBugHunterPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep labels short (1-4 words). Avoid complex vocabulary.

Create a "bug-hunter" exercise: a short snippet with exactly ONE broken line the
player must identify. Return ONLY JSON with this shape:
{
  "prompt": string,                 // one-line instruction
  "language": "html" | "css" | "javascript",
  "lines": [ { "id": string, "code": string } ],
  "buggyLineId": string,            // id of the single broken line
  "explanation": string             // why that line is wrong
}

Rules:
- "buggyLineId" must match exactly one line in "lines".
- Only ONE line is broken; all others must be correct.
- Use a mix of obvious and subtle bugs for engagement.
`;
