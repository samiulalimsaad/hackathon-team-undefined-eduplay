import type { Preferences } from "@eduplay/schemas";

/**
 * Everything a prompt builder needs to personalize a generation. Extend this as
 * new signals become available (past performance, streaks, locale, …) — adding
 * a field never breaks existing builders.
 */
export interface PromptContext {
  prefs: Preferences;
  subtopic: { id: string; name: string };
  topic: { name: string; slug: string };
  /** Optional seeded learn-card markdown to ground the generated content. */
  learnContext?: string;
}

/** Pure function: context -> a prompt string for one engine. */
export type PromptBuilder = (ctx: PromptContext) => string;

/**
 * Shared preamble every builder can reuse — frames difficulty, topic, and the
 * free-form preference hints so personalization is consistent across engines.
 */
export function personaPreamble(ctx: PromptContext): string {
  const { prefs, topic, subtopic } = ctx;
  const hintLines = Object.entries(prefs.hints ?? {})
    .map(([k, v]) => `- ${k}: ${JSON.stringify(v)}`)
    .join("\n");
  return [
    `You are generating a ${prefs.difficulty} web-development exercise.`,
    `Topic: "${topic.name}". Subtopic: "${subtopic.name}".`,
    prefs.subtopicInterests.length
      ? `The learner is especially interested in: ${prefs.subtopicInterests.join(", ")}.`
      : "",
    hintLines ? `Additional learner hints:\n${hintLines}` : "",
    ctx.learnContext
      ? `Ground the exercise in this lesson material:\n"""\n${ctx.learnContext}\n"""`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}
