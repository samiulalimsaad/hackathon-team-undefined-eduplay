import type { Engine } from "@eduplay/schemas";

/**
 * Provider-agnostic content generation seam. OFFLINE ONLY — used exclusively by
 * the seed script, never by the server at request time. Implementations force
 * structured JSON output; the caller Zod-validates against the engine schema.
 */
export interface ContentProvider {
  generate(
    engine: Engine,
    prompt: string,
    opts?: { quality?: "bulk" | "high" },
  ): Promise<unknown>;
}
