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
 * Shared JSON-output contract appended to every prompt, regardless of engine
 * or AI_PROVIDER. Prompt builders describe the desired shape; this trailer
 * forces strict, provider-agnostic compliance so switching providers doesn't
 * change output reliability (e.g. the OpenRouter path has no API-level
 * structured-output forcing and relied on this text alone).
 */
function withJsonContract(prompt: string): string {
  return `${prompt}

OUTPUT FORMAT — follow exactly, no exceptions:
- Respond with ONLY a single valid JSON object. No markdown code fences, no
  backticks, no explanation, no text before or after the JSON.
- The JSON must be syntactically valid: double-quoted keys/strings, no
  trailing commas, no comments, no unquoted values.
- Match the field names and structure described above exactly — do not add,
  rename, or omit fields.
- Do not wrap the object in another object or array unless explicitly shown
  above.`;
}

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
  /**
   * Optional structural check beyond Zod shape validation (e.g. graph
   * topology quality). Returns null when content passes, or a reason string
   * fed back into the re-prompt loop when it doesn't. Unlike a Zod failure,
   * exhausting retries here falls back to returning the last shape-valid
   * attempt rather than throwing — this is a quality gate, not a
   * correctness gate.
   */
  postValidate?: (data: unknown) => string | null,
): Promise<unknown> {
  const provider = getProvider();
  const schema = ENGINE_SCHEMAS[engine];
  let lastError: unknown;
  let lastValid: unknown;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    // Provider call retries transient overload/rate-limit errors internally.
    const raw = await generateWithBackoff(
      provider,
      engine,
      withJsonContract(prompt),
      quality,
    );
    const parsed = schema.safeParse(raw);
    if (parsed.success) {
      const issue = postValidate?.(parsed.data);
      if (!issue) return parsed.data;

      lastValid = parsed.data;
      process.stderr.write(
        `Attempt ${attempt}/${maxRetries} failed quality check; retrying. ${issue}\n`,
      );
      prompt = `${prompt}\n\n${issue}\nReturn corrected JSON.`;
      continue;
    }

    lastError = parsed.error;
    process.stderr.write(
      `Attempt ${attempt}/${maxRetries} failed Zod validation; retrying.\n`,
    );
    // Re-prompt with the validation error appended so the model can self-correct.
    prompt = `${prompt}\n\nPrevious attempt was invalid: ${JSON.stringify(
      parsed.error.issues,
    )}\nReturn corrected JSON.`;
  }
  if (lastValid !== undefined) {
    process.stderr.write(
      `Exhausted retries on quality check for ${engine}; accepting last shape-valid attempt.\n`,
    );
    return lastValid;
  }
  throw new Error(
    `Failed to generate valid ${engine} content after ${maxRetries} attempts: ${String(lastError)}`,
  );
}
