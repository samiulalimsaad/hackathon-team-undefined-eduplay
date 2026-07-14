import type { Engine } from "@eduplay/schemas";

/**
 * Provider-agnostic content generation seam. Used by the runtime play-start
 * route AND the offline seed script. Implementations force structured JSON
 * output; the caller Zod-validates against the engine schema.
 */
export interface ContentProvider {
  generate(
    engine: Engine,
    prompt: string,
    opts?: { quality?: "bulk" | "high" },
  ): Promise<unknown>;
}
