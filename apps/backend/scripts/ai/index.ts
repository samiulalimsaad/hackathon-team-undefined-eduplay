import type { ContentProvider } from "./provider.js";
import { AnthropicProvider } from "./anthropic.js";
import { env } from "../../src/lib/env.js";

/**
 * Resolve the configured content provider. OFFLINE ONLY.
 *
 * To add another provider later, implement ContentProvider in its own file and
 * add a case here, e.g.:
 *   case "openai":  return new OpenAIProvider();
 *   case "gemini":  return new GeminiProvider();
 *   case "grok":    return new GrokProvider();
 */
export function getProvider(): ContentProvider {
  const provider = env.AI_PROVIDER;
  switch (provider) {
    case "anthropic":
      return new AnthropicProvider();
    default:
      throw new Error(`Unknown AI_PROVIDER: ${provider}`);
  }
}

export type { ContentProvider };
