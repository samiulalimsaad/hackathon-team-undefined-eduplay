import {
  CareerSubtopicSuggestionsResponseSchema,
  type CareerSubtopicSuggestion,
} from "@eduplay/schemas";
import { getProvider } from "./index.js";
import { isDisallowedCareerText } from "./careerContentFilter.js";

const MAX_SUBTOPICS = 12;

function buildPrompt(itemName: string, query: string): string {
  return `
You are a career-guidance assistant embedded in an educational app. A user is
building a learning path for the career "${itemName}" and is searching within
it for skills/subtopics. Their search text is: "${query}" (may be empty — if
empty, suggest the most foundational/valuable subtopics for this career).

Return ONLY strict JSON, no markdown fences, no prose, matching exactly:
{ "subtopics": [ { "name": string, "rationale": string } ] }

Rules:
- Suggest 6-12 concrete, learnable skills/subtopics for "${itemName}".
- "rationale" is one short sentence (max ~25 words), plain/encouraging/professional.
- STRICT CONTENT SCOPE: same as above — no sexual, religious, political, or
  off-topic content, even if implied by the query or career name. If the
  career name or query is itself disallowed, return an empty subtopics array.
- No duplicate/near-duplicate subtopics.
`;
}

function stripCodeFences(text: string): string {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

/**
 * Generate AI career-subtopic suggestions for the "Grow Career" wizard, Step 2.
 * Same retry/validate/filter pattern as generateCareerItemSuggestions.
 */
export async function generateCareerSubtopicSuggestions(
  itemName: string,
  query: string,
): Promise<CareerSubtopicSuggestion[]> {
  const provider = getProvider();
  const basePrompt = buildPrompt(itemName, query);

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
      const result = CareerSubtopicSuggestionsResponseSchema.safeParse(parsed);
      if (!result.success) {
        lastError = result.error;
        continue;
      }

      const filtered = result.data.subtopics.filter((subtopic) => {
        const disallowed = isDisallowedCareerText(
          `${subtopic.name} ${subtopic.rationale}`,
        );
        if (disallowed) {
          process.stderr.write(
            `[careerContentFilter] dropped subtopic suggestion "${subtopic.name}" (disallowed content)\n`,
          );
        }
        return !disallowed;
      });

      return filtered.slice(0, MAX_SUBTOPICS);
    } catch (error) {
      lastError = error;
    }
  }

  throw new Error(
    `Failed to generate career subtopic suggestions after 2 attempts: ${String(lastError)}`,
  );
}
