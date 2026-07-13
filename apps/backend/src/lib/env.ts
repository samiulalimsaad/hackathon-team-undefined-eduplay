import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

/**
 * Validated, typed environment. Single source of truth for backend config —
 * import `env` instead of reading `process.env` directly. Validation runs once
 * at first import; missing/invalid required vars throw early with a clear error.
 *
 * AI keys are for the OFFLINE seed script only and are optional so the server
 * (and the whole app) boots and runs with no AI key present.
 */
export const env = createEnv({
  server: {
    PORT: z.coerce.number().default(5000),
    MONGODB_URI: z.string().default("mongodb://127.0.0.1:27017/eduplay"),
    BETTER_AUTH_SECRET: z
      .string()
      .min(1)
      .default("dev-insecure-secret-change-me-0123456789"),
    BETTER_AUTH_URL: z.string().url().default("http://localhost:5000"),
    // Optional: leaderboard uses Redis ZSET when set, else a Mongo sorted query.
    REDIS_URL: z.string().url().optional(),
    // Offline seed script only.
    AI_PROVIDER: z.enum(["anthropic"]).default("anthropic"),
    ANTHROPIC_API_KEY: z.string().optional(),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});
