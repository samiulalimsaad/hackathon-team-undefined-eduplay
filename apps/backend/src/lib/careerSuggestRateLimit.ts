import rateLimit from "express-rate-limit";
import { env } from "./env.js";

/**
 * Backstop rate limiter for the AI-backed career-suggestion endpoints
 * (GET /api/career/suggest-items, /api/career/suggest-subtopics). Keyed by
 * IP, not user id — requireUser is called inline inside each handler (not
 * as Express middleware), so req.user isn't populated at the point this
 * middleware runs. Never applied to careerPaths.ts CRUD routes.
 */
export const careerSuggestRateLimit = rateLimit({
  windowMs: env.CAREER_SUGGEST_RATE_LIMIT_WINDOW_MS,
  max: env.CAREER_SUGGEST_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many suggestion requests, please slow down." },
});
