import { Router } from "express";
import { requireUser } from "../lib/session.js";
import { env } from "../lib/env.js";
import { isAiConfigured } from "../lib/ai/index.js";
import { generateCareerItemSuggestions } from "../lib/ai/generateCareerItemSuggestions.js";
import { generateCareerSubtopicSuggestions } from "../lib/ai/generateCareerSubtopicSuggestions.js";
import { careerSuggestRateLimit } from "../lib/careerSuggestRateLimit.js";

export const careerSuggestionsRouter = Router();

// GET /api/career/suggest-items?q=<string> -> { items: CareerItemSuggestion[] }
// Explicit search only (button/Enter on the frontend) — no debounce, so no
// assumption of high call frequency; rate limiting is still a hard backstop.
careerSuggestionsRouter.get(
  "/suggest-items",
  careerSuggestRateLimit,
  async (req, res) => {
    try {
      const user = await requireUser(req);
      if (!user) return res.status(401).json({ error: "Unauthorized" });

      if (!isAiConfigured()) {
        return res.status(503).json({
          error: `AI content generation is not configured (provider: ${env.AI_PROVIDER}).`,
        });
      }

      const q = typeof req.query.q === "string" ? req.query.q : "";
      const items = await generateCareerItemSuggestions(q);
      return res.json({ items });
    } catch (error) {
      return res.status(500).json({ error: String(error) });
    }
  },
);

// GET /api/career/suggest-subtopics?item=<string>&q=<string> -> { subtopics: CareerSubtopicSuggestion[] }
// `item` carries the career item's NAME, not a DB id — Step 2 of the wizard
// operates on unsaved wizard-local selections.
careerSuggestionsRouter.get(
  "/suggest-subtopics",
  careerSuggestRateLimit,
  async (req, res) => {
    try {
      const user = await requireUser(req);
      if (!user) return res.status(401).json({ error: "Unauthorized" });

      if (!isAiConfigured()) {
        return res.status(503).json({
          error: `AI content generation is not configured (provider: ${env.AI_PROVIDER}).`,
        });
      }

      const item = typeof req.query.item === "string" ? req.query.item : "";
      const q = typeof req.query.q === "string" ? req.query.q : "";
      const subtopics = await generateCareerSubtopicSuggestions(item, q);
      return res.json({ subtopics });
    } catch (error) {
      return res.status(500).json({ error: String(error) });
    }
  },
);
