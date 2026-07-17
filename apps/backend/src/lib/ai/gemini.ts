import type { Engine } from "@eduplay/schemas";
import { GoogleGenAI } from "@google/genai";
import { env } from "../env.js";
import type { ContentProvider } from "./provider.js";
import { repairJson } from "./repairJson.js";

// THE ONLY file that imports @google/genai.
export class GeminiProvider implements ContentProvider {
    private client: GoogleGenAI;

    constructor() {
        this.client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
    }

    async generate(
        engine: Engine,
        prompt: string,
        opts?: { quality?: "bulk" | "high" },
    ): Promise<unknown> {
        // Use the rolling "-latest" aliases so we always target the current stable
        // model (pinned 2.5-* ids get restricted for new users over time).
        // Pinned models ensure your behavior and output formats never change unexpectedly
        const model =
            opts?.quality === "high"
                ? "gemini-2.5-flash" // Stable, highly reliable premium reasoning model
                : "gemini-3.5-flash"; // Latest stable, lightning-fast default model

        // const model =
        // opts?.quality === "high" ? "gemini-3.1-pro-preview" : "gemini-3.5-flash";

        // The SDK has no per-call timeout option; cap the request with an
        // AbortController so a slow generation can't hang the play-start route.
        const abort = new AbortController();
        const timer = setTimeout(() => abort.abort(), 60_000);

        let response;
        try {
            // Force a JSON object response. The caller Zod-validates it against
            // ENGINE_SCHEMAS[engine], so we keep the shape freeform via the prompt.
            response = await this.client.models.generateContent({
                model,
                contents: `${prompt}\n\nEmit valid JSON game content for the "${engine}" engine.`,
                config: {
                    responseMimeType: "application/json",
                    abortSignal: abort.signal,
                },
            });
        } finally {
            clearTimeout(timer);
        }

        const text = response.text;
        if (!text) {
            throw new Error("Gemini response contained no text");
        }
        return repairJson(text);
    }

    async generateText(
        prompt: string,
        opts?: { quality?: "bulk" | "high" },
    ): Promise<string> {
        const model =
            opts?.quality === "high"
                ? "gemini-2.5-flash"
                : "gemini-3.5-flash";

        const abort = new AbortController();
        const timer = setTimeout(() => abort.abort(), 60_000);

        let response;
        try {
            response = await this.client.models.generateContent({
                model,
                contents: prompt,
                config: {
                    abortSignal: abort.signal,
                },
            });
        } finally {
            clearTimeout(timer);
        }

        const text = response.text;
        if (!text) {
            throw new Error("Gemini response contained no text");
        }
        return text;
    }
}
