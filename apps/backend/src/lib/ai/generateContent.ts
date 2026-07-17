import type { Engine } from "@eduplay/schemas";
import { generateValidated } from "./generateValidated.js";
import { PROMPT_BUILDERS, type PromptContext } from "./prompts/index.js";

/**
 * Runtime entry point: build the personalized prompt for the chosen engine,
 * generate, and Zod-validate against the engine schema. Returns validated inner
 * content (the ENGINE_SCHEMAS[engine] shape). Throws on repeated failure — the
 * caller surfaces an error/retry to the user (no seeded fallback by design).
 */
export function generatePersonalizedContent(
  engine: Engine,
  ctx: PromptContext,
): Promise<unknown> {
  const prompt = PROMPT_BUILDERS[engine](ctx);
  // Runtime retries kept low (2) to bound play-start latency.
  return generateValidated(engine, prompt, "bulk", 2);
}
