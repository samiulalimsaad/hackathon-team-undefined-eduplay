import type { Engine } from "@eduplay/schemas";
import OpenAI from "openai";
import { env } from "../env.js";
import type { ContentProvider } from "./provider.js";

// THE ONLY file that imports openai.
export class OpenAIProvider implements ContentProvider {
    private client: OpenAI;

    constructor() {
        this.client = new OpenAI({
            apiKey: env.OPENAI_API_KEY,
            // Cap the request so a slow generation can't hang the play-start route.
            timeout: 60_000,
        });
    }

    async generate(
        engine: Engine,
        prompt: string,
        opts?: { quality?: "bulk" | "high" },
    ): Promise<unknown> {
        const model = opts?.quality === "high" ? "gpt-5" : "gpt-5-mini";

        // Single generic function tool: force the model to emit a JSON object. The
        // caller Zod-validates it against ENGINE_SCHEMAS[engine], so we keep it freeform.
        const response = await this.client.chat.completions.create({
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
        });

        const toolCall = response.choices[0]?.message.tool_calls?.[0];
        if (!toolCall || toolCall.type !== "function") {
            throw new Error("OpenAI response contained no function tool_call");
        }
        return JSON.parse(toolCall.function.arguments);
    }

    async generateText(
        prompt: string,
        opts?: { quality?: "bulk" | "high" },
    ): Promise<string> {
        const model = opts?.quality === "high" ? "gpt-5" : "gpt-5-mini";

        const response = await this.client.chat.completions.create({
            model,
            max_tokens: 2048,
            messages: [{ role: "user", content: prompt }],
        });

        const content = response.choices[0]?.message?.content;
        if (!content) {
            throw new Error("OpenAI response contained no content");
        }
        return content;
    }
}
