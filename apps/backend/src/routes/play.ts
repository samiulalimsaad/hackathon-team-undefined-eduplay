import { Router } from "express";
import {
  PreferencesSchema,
  PreferencesOverrideSchema,
  makeEnvelope,
  type Engine,
} from "@eduplay/schemas";
import {
  SubtopicModel,
  TopicModel,
  LearnCardModel,
  UserPreferencesModel,
  GameSessionModel,
} from "../models/index.js";
import { requireUser } from "../lib/session.js";
import { env } from "../lib/env.js";
import { selectEngine } from "../lib/engineSelect.js";
import { generatePersonalizedContent } from "../lib/ai/generateContent.js";
import { isAiConfigured } from "../lib/ai/index.js";
import { ENGINES } from "@eduplay/schemas";

export const playRouter = Router();

// POST /api/play/start  body: { subtopicId, override? }
// Selects an engine from the user's prefs, generates personalized content,
// persists a GameSession, and returns it for rendering. Regenerates every play.
playRouter.post("/start", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    // AI key is on the runtime play path now — fail loud if the SELECTED
    // provider (env.AI_PROVIDER) has no key configured.
    if (!isAiConfigured()) {
      return res.status(503).json({
        error: `AI content generation is not configured (provider: ${env.AI_PROVIDER}).`,
      });
    }

    const { subtopicId, override } = req.body ?? {};
    if (!subtopicId) {
      return res.status(400).json({ error: "subtopicId required" });
    }

    const subtopic = await SubtopicModel.findById(subtopicId).lean();
    if (!subtopic) return res.status(404).json({ error: "Subtopic not found" });
    const topic = await TopicModel.findById(subtopic.topicId).lean();
    if (!topic) return res.status(404).json({ error: "Topic not found" });

    // Effective prefs = saved profile <- per-play override (both validated).
    const savedDoc = await UserPreferencesModel.findOne({
      userId: user.id,
    }).lean();
    const saved = savedDoc
      ? {
          preferredCategories: savedDoc.preferredCategories,
          topicInterests: savedDoc.topicInterests,
          subtopicInterests: savedDoc.subtopicInterests,
          difficulty: savedDoc.difficulty,
          hints: savedDoc.hints,
        }
      : {};
    const overrideParsed = PreferencesOverrideSchema.safeParse(override ?? {});
    if (!overrideParsed.success) {
      return res
        .status(400)
        .json({ error: "Invalid override", issues: overrideParsed.error.issues });
    }
    // Drop undefined override keys so they don't clobber saved values.
    const overrideClean = Object.fromEntries(
      Object.entries(overrideParsed.data).filter(([, v]) => v !== undefined),
    );
    const prefs = PreferencesSchema.parse({ ...saved, ...overrideClean });

    const validEngines = (
      (subtopic.validEngines?.length
        ? subtopic.validEngines
        : [...ENGINES]) as Engine[]
    ).filter((e): e is Engine => (ENGINES as readonly string[]).includes(e));
    const engine = selectEngine(
      validEngines,
      prefs.preferredCategories,
      Math.floor(Math.random() * 1000),
    );

    const learnCard = await LearnCardModel.findOne({ subtopicId }).lean();

    let innerContent: unknown;
    try {
      innerContent = await generatePersonalizedContent(engine, {
        prefs,
        subtopic: { id: String(subtopic._id), name: subtopic.name },
        topic: { name: topic.name, slug: topic.slug },
        learnContext: learnCard?.markdown,
      });
    } catch (genError) {
      // No seeded fallback by design — surface for the client to retry.
      return res
        .status(502)
        .json({ error: `Content generation failed: ${String(genError)}` });
    }

    // AI emits only inner content; the SERVER wraps it in the universal envelope
    // (deterministic — meta/rewards are not AI-controlled). This envelope is what
    // we persist and render; /api/score re-validates envelope.content.
    const contentJson = makeEnvelope(engine, innerContent, {
      meta: { title: subtopic.name },
      // Cap awarded by server-side scoring (xpForScore(100) === 10).
      rewards: { xp: 10 },
      localization: { language: "en" },
    });

    const session = await GameSessionModel.create({
      userId: user.id,
      subtopicId,
      engine,
      contentJson,
      prefsSnapshot: prefs,
      status: "active",
    });

    return res.json({
      playId: String(session._id),
      engine,
      contentJson,
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
