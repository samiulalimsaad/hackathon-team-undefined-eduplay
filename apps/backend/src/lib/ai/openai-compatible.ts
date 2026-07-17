import OpenAI from "openai";
import type { Engine } from "@eduplay/schemas";
import type { ContentProvider } from "./provider.js";
import { env } from "../env.js";
import { repairJson } from "./repairJson.js";

/**
 * Generic OpenAI-compatible provider. Works with any API that speaks the
 * OpenAI chat/completions protocol — OpenCode Zen, OpenRouter, Ollama,
 * LM Studio, local llama.cpp, custom gateways, etc.
 *
 * Configured via either:
 *   OPENROUTER_*               — first-class OpenRouter preset
 * or:
 *   OPENAI_COMPATIBLE_BASE_URL  — the API endpoint (e.g. https://api.opencode.ai/v1)
 *   OPENAI_COMPATIBLE_API_KEY   — the API key
 *   OPENAI_COMPATIBLE_MODEL_BULK — model for normal quality (default: gpt-4o-mini)
 *   OPENAI_COMPATIBLE_MODEL_HIGH — model for high quality (default: gpt-4o)
 *
 * THE ONLY file that imports openai for this provider variant.
 */
export class OpenAICompatibleProvider implements ContentProvider {
  private client: OpenAI;
  private modelBulk: string;
  private modelHigh: string;

  constructor() {
    const useOpenRouterPreset = env.AI_PROVIDER === "openrouter";
    const defaultHeaders = useOpenRouterPreset
      ? {
          ...(env.OPENROUTER_SITE_URL
            ? { "HTTP-Referer": env.OPENROUTER_SITE_URL }
            : {}),
          ...(env.OPENROUTER_APP_NAME ? { "X-Title": env.OPENROUTER_APP_NAME } : {}),
        }
      : undefined;

    this.client = new OpenAI({
      apiKey: useOpenRouterPreset
        ? (env.OPENROUTER_API_KEY ?? env.OPENAI_COMPATIBLE_API_KEY)
        : env.OPENAI_COMPATIBLE_API_KEY,
      baseURL: useOpenRouterPreset
        ? "https://openrouter.ai/api/v1"
        : env.OPENAI_COMPATIBLE_BASE_URL,
      defaultHeaders,
      timeout: 120_000,
    });
    this.modelBulk = useOpenRouterPreset
      ? (env.OPENROUTER_MODEL_BULK ??
          env.OPENAI_COMPATIBLE_MODEL_BULK ??
          "openai/gpt-4o-mini")
      : (env.OPENAI_COMPATIBLE_MODEL_BULK ?? "gpt-4o-mini");
    this.modelHigh = useOpenRouterPreset
      ? (env.OPENROUTER_MODEL_HIGH ??
          env.OPENAI_COMPATIBLE_MODEL_HIGH ??
          "openai/gpt-4o")
      : (env.OPENAI_COMPATIBLE_MODEL_HIGH ?? "gpt-4o");
  }

  async generate(
    engine: Engine,
    prompt: string,
    opts?: { quality?: "bulk" | "high" },
  ): Promise<unknown> {
    const model = opts?.quality === "high" ? this.modelHigh : this.modelBulk;
    const useOpenRouterPreset = env.AI_PROVIDER === "openrouter";
    const response = await this.client.chat.completions.create(
      useOpenRouterPreset
        ? {
            model,
            messages: [{ role: "user", content: prompt }],
          }
        : {
            model,
            tools: [
              {
                type: "function",
                function: {
                  name: "emit_content",
                  description: `Emit valid JSON game content for the "${engine}" engine.`,
                  parameters: {
                    type: "object",
                    additionalProperties: true,
                  },
                },
              },
            ],
            tool_choice: {
              type: "function",
              function: { name: "emit_content" },
            },
            messages: [{ role: "user", content: prompt }],
          },
    );

    // Try tool call first (OpenAI, Anthropic via proxy, etc.)
    const choice = response.choices?.[0];
    const toolCall = choice?.message?.tool_calls?.[0];
    if (toolCall && toolCall.type === "function") {
      return JSON.parse(toolCall.function.arguments);
    }

    // Fallback: some models/providers return JSON as plain text content
    // instead of using tool calling (e.g. smaller models, Ollama, etc.)
    const content = choice?.message?.content;
    if (content) {
      return this.parseJsonFromText(content, engine);
    }

    throw new Error(
      `OpenAI-compatible response contained no tool_call and no content. ` +
        `Model: ${model}, response: ${JSON.stringify(response).slice(0, 500)}`,
    );
  }

  async generateText(
    prompt: string,
    opts?: { quality?: "bulk" | "high" },
  ): Promise<string> {
    const model = opts?.quality === "high" ? this.modelHigh : this.modelBulk;

    const response = await this.client.chat.completions.create({
      model,
      // Explicit cap: several OpenRouter models default to a low completion
      // length (e.g. ~256 tokens) when unset, truncating freeform text mid-sentence.
      max_tokens: 2048,
      messages: [{ role: "user", content: prompt }],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("OpenAI-compatible response contained no content");
    }
    return content;
  }

  /** Extract and parse JSON from model text output. */
  private parseJsonFromText(text: string, engine: Engine): unknown {
    // Try direct parse first
    try {
      return JSON.parse(text);
    } catch {
      // Not direct JSON — try to extract from markdown code blocks
    }

    // Extract JSON from ```json ... ``` or ``` ... ``` blocks
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[1].trim());
      } catch {
        // Try repair on extracted block
        try {
          return repairJson(jsonMatch[1].trim());
        } catch {
          // Fall through
        }
      }
    }

    // Try to find a JSON object in the text (first { ... } block)
    const objMatch = text.match(/\{[\s\S]*\}/);
    if (objMatch) {
      try {
        return JSON.parse(objMatch[0]);
      } catch {
        // Try repair on extracted object
        try {
          return repairJson(objMatch[0]);
        } catch {
          // Fall through
        }
      }
    }

    throw new Error(
      `Could not parse JSON from OpenAI-compatible response for engine "${engine}". ` +
        `Response preview: ${text.slice(0, 300)}`,
    );
  }
}
