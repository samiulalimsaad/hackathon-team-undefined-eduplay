import {
  CareerItemSuggestionsResponseSchema,
  type CareerItemSuggestion,
} from "@eduplay/schemas";
import { getProvider } from "./index.js";
import { isDisallowedCareerText } from "./careerContentFilter.js";

const MAX_ITEMS = 12;

function buildPrompt(query: string): string {
  return `
You are a career-guidance assistant embedded in an educational app. A user is
searching for career paths, roles, industries, or professional fields to learn
about. Their current search text is: "${query}" (may be empty — if empty,
suggest broadly popular, in-demand career paths across technology, business,
healthcare, skilled trades, creative, and other professional domains).

Return ONLY strict JSON, no markdown fences, no prose, matching exactly:
{ "items": [ { "name": string } ] }

Rules:
- Suggest 6-12 concrete career/professional items relevant to the search text.
- STRICT CONTENT SCOPE: suggestions must be strictly career/professional/
  educational in nature. Never suggest, reference, or allude to sexual content,
  religious topics or figures, political parties/ideologies/figures, violence,
  or any content unsuitable for a general professional-learning audience.
- If the search text itself requests or implies disallowed content, ignore
  that part and return an empty items array, or substitute clearly
  professional alternatives.
- No duplicate/near-duplicate items. "name" is a short real-world title (2-6 words).
`;
}

function stripCodeFences(text: string): string {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

/**
 * Generate AI career-item suggestions for the "Grow Career" wizard, Step 1.
 * Empty `query` = suggest broadly popular careers. Retries once with a
 * stricter JSON-only instruction on parse/validation failure (max 2 attempts
 * total); throws on second failure. Post-filters through the static
 * content denylist (defense-in-depth against the model ignoring the prompt).
 */
export async function generateCareerItemSuggestions(
  query: string,
): Promise<CareerItemSuggestion[]> {
  const provider = getProvider();
  const basePrompt = buildPrompt(query);

  let lastError: unknown;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const prompt =
      attempt === 1
        ? basePrompt
        : `${basePrompt}\n\nReturn ONLY valid JSON, no prose, no markdown fences.`;
    try {
      const raw = await provider.generateText(prompt, { quality: "bulk" });
      const stripped = stripCodeFences(raw);
      const parsed = JSON.parse(stripped);
      const result = CareerItemSuggestionsResponseSchema.safeParse(parsed);
      if (!result.success) {
        lastError = result.error;
        continue;
      }

      const filtered = result.data.items.filter((item) => {
        const disallowed = isDisallowedCareerText(item.name);
        if (disallowed) {
          process.stderr.write(
            `[careerContentFilter] dropped item suggestion "${item.name}" (disallowed content)\n`,
          );
        }
        return !disallowed;
      });

      return filtered.slice(0, MAX_ITEMS);
    } catch (error) {
      lastError = error;
    }
  }

  throw new Error(
    `Failed to generate career item suggestions after 2 attempts: ${String(lastError)}`,
  );
}
