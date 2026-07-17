import { personaPreamble, type PromptBuilder } from "./types.js";

/**
 * Prompt builder for the sort-categorize engine (drag items into buckets).
 * Output must satisfy SortCategorizeSchema:
 *   { prompt?, categories[{id,label}], items[{id,label,categoryId}] }
 */
export const buildSortCategorizePrompt: PromptBuilder = (ctx) => `
${personaPreamble(ctx)}

IMPORTANT: Use simple English words that a Bangladeshi student can easily understand. Keep labels short (1-4 words). Avoid complex vocabulary.

Create a "sort-categorize" exercise: the learner drags items into the correct
category bucket. Return ONLY JSON with this shape:
{
  "prompt": string,                                            // one-line instruction
  "categories": [ { "id": string, "label": string } ],         // 2-4 buckets
  "items": [ { "id": string, "label": string, "categoryId": string } ]  // 5-8 items
}

Rules:
- Every "categoryId" on an item must exactly match an "id" in "categories".
- Buckets must be mutually exclusive for every item (exactly one correct bucket
  per item, no ambiguous cases).
- Labels must be SHORT (a term, snippet, or short phrase).
- Cover every category with at least one item.
- Use 2-4 categories and 5-8 items total.
`;
