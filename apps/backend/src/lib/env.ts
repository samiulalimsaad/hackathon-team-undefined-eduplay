import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

/**
 * Validated, typed environment. Single source of truth for backend config —
 * import `env` instead of reading `process.env` directly. Validation runs once
 * at first import; missing/invalid required vars throw early with a clear error.
 *
 * AI keys drive both the offline seed script AND the runtime /api/play/start
 * personalized generation. Kept optional so the server boots with no key; the
 * play route returns a clear 503 when it's unset rather than crashing at boot.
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
    // Extra origins allowed by better-auth's CSRF/origin check (comma-separated).
    // Include every URL users will reach the app from (e.g. http://localhost:5000
    // for local Docker testing, https://yourdomain.com for production).
    TRUSTED_ORIGINS: z.string().optional(),
    // Optional: leaderboard uses Redis ZSET when set, else a Mongo sorted query.
    REDIS_URL: z.string().url().optional(),
    // Drives both the offline seed script AND runtime /api/play/start. The play
    // route requires the key for THIS provider (see lib/ai/index.ts isAiConfigured).
    AI_PROVIDER: z
      .enum([
        "anthropic",
        "openai",
        "gemini",
        "openai-compatible",
        "openrouter",
      ])
      .default("anthropic"),
    ANTHROPIC_API_KEY: z.string().optional(),
    OPENAI_API_KEY: z.string().optional(),
    GEMINI_API_KEY: z.string().optional(),
    // OpenRouter preset (OpenAI-compatible API with OpenRouter defaults/headers).
    OPENROUTER_API_KEY: z.string().optional(),
    OPENROUTER_MODEL_BULK: z.string().optional(),
    OPENROUTER_MODEL_HIGH: z.string().optional(),
    OPENROUTER_SITE_URL: z.string().url().optional(),
    OPENROUTER_APP_NAME: z.string().optional(),
    // OpenAI-compatible provider (OpenCode Zen, OpenRouter, Ollama, etc.)
    OPENAI_COMPATIBLE_API_KEY: z.string().optional(),
    OPENAI_COMPATIBLE_BASE_URL: z.string().url().optional(),
    OPENAI_COMPATIBLE_MODEL_BULK: z.string().optional(),
    OPENAI_COMPATIBLE_MODEL_HIGH: z.string().optional(),
    // Rate limiting for the career-suggestion AI endpoints (IP-keyed backstop).
    CAREER_SUGGEST_RATE_LIMIT_MAX: z.coerce.number().default(10),
    CAREER_SUGGEST_RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60_000),
  },
  runtimeEnv: process.env,
  emptyStringAsUndefined: true,
});
