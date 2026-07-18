import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the lane-racer engine (pick the right lane at each
 * junction to keep the car on track). Output must satisfy LaneRacerSchema:
 *   { prompt?, segments:[{id, question, lanes:[{id,label}], correctLaneId}] }
 */
export const buildLaneRacerPrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep questions short (under 12 words) and lane labels very short (1-3 words). Avoid complex vocabulary.

Create a "lane-racer" exercise: a car races down a multi-lane road. At every
junction a question appears; the player picks the correct lane to keep the
car on track. Each segment = one junction = one question with 2-3 lane
options. Return ONLY JSON with this shape:
{
  "prompt": string,                                  // one-line race flavor (e.g. "Pick the right lane at every junction to finish the race")
  "segments": [
    {
      "id": string,
      "question": string,                             // the question at this junction
      "lanes": [ { "id": string, "label": string } ], // 2-3 lane options
      "correctLaneId": string                         // id of the single correct lane
    }
  ]
}

Rules:
- Use 5-6 segments (minimum 5) for a balanced challenge.
- Each segment is a knowledge check about "${ctx.subtopic.name}". The
  "question" must be a real, answerable question (not a statement).
- Provide 2-3 lane options per segment. The "correctLaneId" must match
  exactly one lane id in "lanes".
- The correct lane must be a TRUE, factually correct answer to the
  question — the player is testing their knowledge, not their luck.
- Lane labels should be SHORT (1-3 words). Where the answer is a longer
  term, summarize it (e.g. "True", "False", "Margin", "Padding", "const",
  "let"). NEVER include the full answer in the prompt; the lane label IS
  the answer.
- Order the lanes so position does not give a hint (do NOT put the correct
  lane first in every segment).
- The "prompt" should set the racing tone (e.g. "Pick the right lane at
  every junction to finish the race").
`;
