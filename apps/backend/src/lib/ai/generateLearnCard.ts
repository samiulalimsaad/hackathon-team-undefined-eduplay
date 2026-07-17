import { getProvider } from "./index.js";

/**
 * Generate a short "what you just learned" markdown card for a subtopic.
 * Freeform text (not schema-bound), used to lazily backfill LearnCardModel
 * when a subtopic has none — e.g. subtopics from seed-topics.ts, which never
 * authors learn cards up front.
 */
export async function generateLearnCard(
  subtopicName: string,
  topicName: string,
): Promise<string> {
  const provider = getProvider();
  const prompt = `
Write a short "what you just learned" recap card for a web-development learner
who just finished a mini-game exercise on "${subtopicName}" (part of the topic
"${topicName}").

Return ONLY markdown (no surrounding JSON, no code fences around the whole
response). 150-250 words. Structure:
- One short heading
- 2-4 sentences or bullet points explaining the core concept plainly
- Optionally one short code snippet if it clarifies the concept

Keep it encouraging and beginner-friendly.
`;
  return provider.generateText(prompt, { quality: "bulk" });
}
