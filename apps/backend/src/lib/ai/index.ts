import type { ContentProvider } from "./provider.js";
import { AnthropicProvider } from "./anthropic.js";
import { OpenAIProvider } from "./openai.js";
import { GeminiProvider } from "./gemini.js";
import { OpenAICompatibleProvider } from "./openai-compatible.js";
import { env } from "../env.js";

/**
 * Resolve the configured content provider, selected by AI_PROVIDER env.
 *
 * To add another provider later, implement ContentProvider in its own file and
 * add a case here, e.g.:
 *   case "grok":    return new GrokProvider();
 */
export function getProvider(): ContentProvider {
  const provider = env.AI_PROVIDER;
  switch (provider) {
    case "anthropic":
      return new AnthropicProvider();
    case "openai":
      return new OpenAIProvider();
    case "gemini":
      return new GeminiProvider();
    case "openai-compatible":
    case "openrouter":
      return new OpenAICompatibleProvider();
    default:
      throw new Error(`Unknown AI_PROVIDER: ${provider}`);
  }
}

/** The API key env var that the currently selected provider requires. */
export function providerApiKey(): string | undefined {
  switch (env.AI_PROVIDER) {
    case "anthropic":
      return env.ANTHROPIC_API_KEY;
    case "openai":
      return env.OPENAI_API_KEY;
    case "gemini":
      return env.GEMINI_API_KEY;
    case "openrouter":
      return env.OPENROUTER_API_KEY ?? env.OPENAI_COMPATIBLE_API_KEY;
    case "openai-compatible":
      return env.OPENAI_COMPATIBLE_API_KEY;
    default:
      return undefined;
  }
}

/** Whether the selected AI provider has a key configured (runtime gen enabled). */
export function isAiConfigured(): boolean {
  return !!providerApiKey();
}

export type { ContentProvider };
