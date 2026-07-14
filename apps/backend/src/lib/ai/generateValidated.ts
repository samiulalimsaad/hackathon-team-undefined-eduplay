import { ENGINE_SCHEMAS, type Engine } from "@eduplay/schemas";
import { getProvider } from "./index.js";

/**
 * Generate content for an engine and validate it against the frozen engine
 * schema, re-prompting with the Zod error so the model can self-correct. Shared
 * by the runtime play-start route and the offline seed script.
 *
 * `maxRetries` bounds latency vs. reliability: the seed script can afford 3;
 * the runtime critical path uses fewer (1–2) to keep play-start snappy.
 */
export async function generateValidated(
  engine: Engine,
  prompt: string,
  quality: "bulk" | "high",
  maxRetries = 2,
): Promise<unknown> {
  const provider = getProvider();
  const schema = ENGINE_SCHEMAS[engine];
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const raw = await provider.generate(engine, prompt, { quality });
    const parsed = schema.safeParse(raw);
    if (parsed.success) return parsed.data;

    lastError = parsed.error;
    process.stderr.write(
      `Attempt ${attempt}/${maxRetries} failed Zod validation; retrying.\n`,
    );
    // Re-prompt with the validation error appended so the model can self-correct.
    prompt = `${prompt}\n\nPrevious attempt was invalid: ${JSON.stringify(
      parsed.error.issues,
    )}\nReturn corrected JSON.`;
  }
  throw new Error(
    `Failed to generate valid ${engine} content after ${maxRetries} attempts: ${String(lastError)}`,
  );
}
