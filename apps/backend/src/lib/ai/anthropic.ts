import Anthropic from "@anthropic-ai/sdk";
import type { Engine } from "@eduplay/schemas";
import type { ContentProvider } from "./provider.js";
import { env } from "../env.js";

// THE ONLY file that imports @anthropic-ai/sdk.
export class AnthropicProvider implements ContentProvider {
  private client: Anthropic;

  constructor() {
    this.client = new Anthropic({
      apiKey: env.ANTHROPIC_API_KEY,
      // Cap the request so a slow generation can't hang the play-start route.
      timeout: 60_000,
    });
  }

  async generate(
    engine: Engine,
    prompt: string,
    opts?: { quality?: "bulk" | "high" },
  ): Promise<unknown> {
    const model =
      opts?.quality === "high" ? "claude-opus-4-8" : "claude-sonnet-5";

    // Single generic tool: force the model to emit a JSON object. The caller
    // Zod-validates it against ENGINE_SCHEMAS[engine], so we keep it freeform.
    const response = await this.client.messages.create({
      model,
      max_tokens: 4096,
      tools: [
        {
          name: "emit_content",
          description: `Emit valid JSON game content for the "${engine}" engine.`,
          input_schema: {
            type: "object",
            additionalProperties: true,
          },
        },
      ],
      tool_choice: { type: "tool", name: "emit_content" },
      messages: [{ role: "user", content: prompt }],
    });

    const toolUse = response.content.find((block) => block.type === "tool_use");
    if (!toolUse || toolUse.type !== "tool_use") {
      throw new Error("Anthropic response contained no tool_use block");
    }
    return toolUse.input;
  }

  async generateText(
    prompt: string,
    opts?: { quality?: "bulk" | "high" },
  ): Promise<string> {
    const model =
      opts?.quality === "high" ? "claude-opus-4-8" : "claude-sonnet-5";

    const response = await this.client.messages.create({
      model,
      max_tokens: 4096,
      messages: [{ role: "user", content: prompt }],
    });

    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("Anthropic response contained no text block");
    }
    return textBlock.text;
  }
}
