import type { Engine, Preferences, SelfEvaluation } from "@eduplay/schemas";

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
  /** Optional self-evaluation scores for difficulty personalization. */
  selfEvaluation?: SelfEvaluation;
  /** Optional recent-attempt performance signal, derived from AttemptHistory. */
  performanceHistory?: { recentAvgScore: number; weakEngines: Engine[] };
}

/** Pure function: context -> a prompt string for one engine. */
export type PromptBuilder = (ctx: PromptContext) => string;

/**
 * Shared preamble every builder can reuse — frames topic and the
 * free-form preference hints so personalization is consistent across engines.
 */
export function personaPreamble(ctx: PromptContext): string {
  const { prefs, topic, subtopic, selfEvaluation, performanceHistory } = ctx;
  const hintLines = Object.entries(prefs.hints ?? {})
    .map(([k, v]) => `- ${k}: ${JSON.stringify(v)}`)
    .join("\n");

  // ── Difficulty tier from attempt history (primary signal) ──
  let difficultyInstructions = "";

  if (performanceHistory) {
    const avg = performanceHistory.recentAvgScore;
    if (avg < 40) {
      difficultyInstructions = [
        "DIFFICULTY: EASY (the student has been scoring below 40% recently)",
        "- Use only 3-4 items (pairs, steps, tiles, etc.) — keep the count low.",
        "- Make the correct answer very obvious. Use clearly different distractors.",
        "- Keep code snippets under 5 lines. Use single-step logic only.",
        "- Add extra hints in the prompt instruction.",
        "- Use only basic, everyday vocabulary.",
      ].join("\n");
    } else if (avg >= 70) {
      difficultyInstructions = [
        "DIFFICULTY: HARD (the student has been scoring above 70% recently)",
        "- Use 7-9 items for a bigger challenge.",
        "- Use subtle, tricky distractors that look almost correct but are wrong.",
        "- Allow multi-step logic, longer code snippets (up to 12 lines), and edge cases.",
        "- Reduce hints in the prompt — let the student figure things out.",
        "- More advanced vocabulary is OK at this level.",
      ].join("\n");
    } else {
      difficultyInstructions = [
        "DIFFICULTY: MEDIUM (the student has been scoring between 40-70%)",
        "- Use 5-6 items for a balanced challenge.",
        "- Mix obvious and slightly tricky distractors.",
        "- Keep code snippets moderate (5-8 lines).",
      ].join("\n");
    }

    if (performanceHistory.weakEngines.length) {
      difficultyInstructions += `\nThe student struggles with these exercise formats: ${performanceHistory.weakEngines.join(", ")}. If this exercise uses one of those formats, add extra hints and simpler wording.`;
    }
  } else {
    difficultyInstructions = [
      "DIFFICULTY: MEDIUM (no performance history yet — assume a new student)",
      "- Use 5-6 items for a balanced challenge.",
      "- Mix obvious and slightly tricky distractors.",
    ].join("\n");
  }

  // ── Self-evaluation soft hints (secondary context only) ──
  const selfEvalHints: string[] = [];
  if (selfEvaluation) {
    if (selfEvaluation.learningProblems <= 2) {
      selfEvalHints.push("This student finds learning difficult. Add extra hints.");
    } else if (selfEvaluation.learningProblems >= 4) {
      selfEvalHints.push("This student learns quickly. Skip excessive hints.");
    }
    if (selfEvaluation.skills <= 2) {
      selfEvalHints.push("This student is still building skills. Keep answers obvious.");
    } else if (selfEvaluation.skills >= 4) {
      selfEvalHints.push("This student is skilled. Add subtle challenges.");
    }
  }

  return [
    `LANGUAGE RULES (very important — always follow these):`,
    `- Use simple, everyday English. The learner is a Bangladeshi student studying in English.`,
    `- Keep sentences short (under 15 words when possible).`,
    `- For code labels, use plain descriptions (e.g. "Add a number" not "Increment the counter").`,
    `- Avoid complex or rare English words. Use basic vocabulary only.`,
    `- All prompt instructions, labels, and explanations must be clear and short.`,
    "",
    `You are generating a web-development exercise.`,
    `Topic: "${topic.name}". Subtopic: "${subtopic.name}".`,
    "",
    difficultyInstructions,
    "",
    prefs.subtopicInterests.length
      ? `The learner is especially interested in: ${prefs.subtopicInterests.join(", ")}.`
      : "",
    hintLines ? `Additional learner hints:\n${hintLines}` : "",
    selfEvalHints.length ? `Learner profile:\n${selfEvalHints.map(h => `- ${h}`).join("\n")}` : "",
    ctx.learnContext
      ? `Ground the exercise in this lesson material:\n"""\n${ctx.learnContext}\n"""`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}
