import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the banana-split-race engine (answer quickly to push the
 * runner down a track). Output must satisfy BananaSplitRaceSchema:
 *   {
 *     prompt?,
 *     questions: [{id, question, choices:[{id,text}], correctChoiceId}],
 *     finishLine, bananasPerCorrect, bananasPerWrong
 *   }
 */
export const buildBananaSplitRacePrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep questions and choices short (under 15 words each). Avoid complex vocabulary.

Create a "banana-split-race" exercise: a series of quick-fire questions about
"${ctx.subtopic.name}". The player answers each question; correct answers push
a runner forward (bananasPerCorrect bananas each) and wrong answers cost
bananasPerWrong bananas each. The race ends when the runner crosses the
finishLine (or the player runs out of questions). Return ONLY JSON with this
shape:
{
  "prompt": string,                                            // one-line instruction / race flavor
  "questions": [
    {
      "id": string,
      "question": string,                                      // the question text
      "choices": [ { "id": string, "text": string } ],         // 2-4 answer choices
      "correctChoiceId": string                                // id of the single correct answer
    }
  ],
  "finishLine": number,                                        // total bananas to cross the finish line (e.g. 10)
  "bananasPerCorrect": number,                                 // bananas added per correct answer (e.g. 2)
  "bananasPerWrong": number                                    // bananas lost per wrong answer (e.g. 1)
}

Rules:
- Use 5-6 questions (minimum 5) for a balanced challenge. Each question must be a
  knowledge check about "${ctx.subtopic.name}", not a generic brainteaser.
- Provide 2-4 answer choices per question. The "correctChoiceId" must match
  exactly one choice id in "choices".
- Make distractors plausible (related vocabulary or concepts) but clearly
  wrong — the player has to actually know the topic to pick the right one.
- Set "finishLine" to a value that makes 60-80% correct answers enough to
  finish the race. Example: 5 questions * 2 bananas per correct = 10 max
  bananas, set "finishLine" to 8 so 4/5 correct is enough to win.
- Set "bananasPerCorrect" to 2 and "bananasPerWrong" to 1 by default — a
  correct answer should still feel rewarding, but a wrong answer shouldn't
  completely kill the run.
- The "prompt" should set the racing/jungle tone (e.g. "Race down the jungle
  track — answer each question to keep your bananas!").
`;
