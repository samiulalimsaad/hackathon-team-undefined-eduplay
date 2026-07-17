import { ENGINE_SCHEMAS, type Engine } from "@eduplay/schemas";
import { getProvider } from "./index.js";
import type { ContentProvider } from "./provider.js";

/** Transient provider errors worth retrying with backoff (overload / rate limit). */
export function isTransient(err: unknown): boolean {
  const msg = String(err);
  return /\b(503|429|500|502|504)\b|UNAVAILABLE|RESOURCE_EXHAUSTED|overloaded|high demand|timeout|ECONNRESET|ETIMEDOUT/i.test(
    msg,
  );
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Call the provider, retrying TRANSIENT failures (503 overloaded, 429 rate limit,
 * network blips) with exponential backoff. This is separate from the Zod
 * self-correction loop below — an overloaded model isn't a bad-shape problem, so
 * we just wait and retry the same request.
 */
async function generateWithBackoff(
  provider: ContentProvider,
  engine: Engine,
  prompt: string,
  quality: "bulk" | "high",
  tries = 4,
): Promise<unknown> {
  let lastError: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await provider.generate(engine, prompt, { quality });
    } catch (err) {
      lastError = err;
      if (!isTransient(err) || i === tries - 1) throw err;
      const delay = 500 * 2 ** i; // 0.5s, 1s, 2s, 4s
      process.stderr.write(
        `Provider transient error (try ${i + 1}/${tries}); backing off ${delay}ms.\n`,
      );
      await sleep(delay);
    }
  }
  throw lastError;
}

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
    // Provider call retries transient overload/rate-limit errors internally.
    const raw = await generateWithBackoff(provider, engine, prompt, quality);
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
