import { Router } from "express";
import { z } from "zod";
import {
  CategorySchema,
  EngineSchema,
  PreferencesSchema,
  makeEnvelope,
} from "@eduplay/schemas";

const StartPlayBodySchema = z.object({
  subtopicId: z.string().min(1, "subtopicId required"),
  preferredCategory: CategorySchema.optional(),
  preferredEngine: EngineSchema.optional(),
});
import {
  SubtopicModel,
  TopicModel,
  LearnCardModel,
  UserPreferencesModel,
  GameSessionModel,
  GameShellModel,
} from "../models/index.js";
import { requireUser } from "../lib/session.js";
import { env } from "../lib/env.js";
import { selectEngineWithAI } from "../lib/ai/selectEngineWithAI.js";
import { generatePersonalizedContent } from "../lib/ai/generateContent.js";
import { isAiConfigured } from "../lib/ai/index.js";
import { isTransient } from "../lib/ai/generateValidated.js";

export const playRouter = Router();

// POST /api/play/start  body: { subtopicId, preferredCategory?, preferredEngine? }
// AI selects an engine and generates personalized content, persists a
// GameSession, and returns it for rendering. Regenerates every play.
// If preferredEngine is provided and valid, it's used directly (skip AI selection).
playRouter.post("/start", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    if (!isAiConfigured()) {
      return res.status(503).json({
        error: `AI content generation is not configured (provider: ${env.AI_PROVIDER}).`,
      });
    }

    const parsedBody = StartPlayBodySchema.safeParse(req.body ?? {});
    if (!parsedBody.success) {
      return res.status(400).json({ error: parsedBody.error.issues[0]?.message ?? "Invalid request body" });
    }
    const { subtopicId, preferredCategory, preferredEngine } = parsedBody.data;

    const subtopic = await SubtopicModel.findById(subtopicId).lean();
    if (!subtopic) return res.status(404).json({ error: "Subtopic not found" });
    const topic = await TopicModel.findById(subtopic.topicId).lean();
    if (!topic) return res.status(404).json({ error: "Topic not found" });

    // Load user preferences (for AI prompt context)
    const savedDoc = await UserPreferencesModel.findOne({
      userId: user.id,
    }).lean();
    const prefs = PreferencesSchema.parse({
      preferredCategories: savedDoc?.preferredCategories ?? [],
      topicInterests: savedDoc?.topicInterests ?? [],
      subtopicInterests: savedDoc?.subtopicInterests ?? [],
      hints: savedDoc?.hints ?? {},
    });

    // Fetch all active game shells from DB
    const gameShells = await GameShellModel.find({ active: true }).lean();
    if (gameShells.length === 0) {
      return res.status(503).json({ error: "No game shells available" });
    }

    // Determine valid engines: intersection of subtopic.validEngines and active game shells
    const activeEngineIds = gameShells.map((s) => s.engineId);
    const validEngineIds = subtopic.validEngines?.length
      ? subtopic.validEngines.filter((e) => activeEngineIds.includes(e))
      : activeEngineIds;

    if (validEngineIds.length === 0) {
      return res.status(400).json({ error: "No valid engines for this subtopic" });
    }

    // Use preferredEngine if provided and valid, otherwise AI selects
    let engineId: string;
    if (preferredEngine && validEngineIds.includes(preferredEngine)) {
      engineId = preferredEngine;
    } else {
      // AI selects the best engine based on history + preferences. This can
      // still throw if the active game shells changed between the fetch above
      // and here (e.g. a shell was deactivated mid-request).
      let selected;
      try {
        selected = await selectEngineWithAI({
          userId: user.id,
          topicName: topic.name,
          subtopicName: subtopic.name,
          preferredCategory,
          validEngineIds,
        });
      } catch {
        return res.status(400).json({ error: "No valid engines for this subtopic" });
      }
      engineId = selected.engineId;
    }

    // Fetch learn card for AI context
    const learnCard = await LearnCardModel.findOne({ subtopicId }).lean();

    // AI generates content for the selected engine
    let innerContent: unknown;
    try {
      innerContent = await generatePersonalizedContent(engineId as any, {
        prefs,
        subtopic: { id: String(subtopic._id), name: subtopic.name },
        topic: { name: topic.name, slug: topic.slug },
        learnContext: learnCard?.markdown,
      });
    } catch (genError) {
      process.stderr.write(`Content generation failed: ${String(genError)}\n`);
      const friendlyMessage = isTransient(genError)
        ? "Our AI is a little busy right now — please try again in a few seconds."
        : "We couldn't generate your game right now. Please try again.";
      return res.status(502).json({ error: friendlyMessage });
    }

    // Wrap in universal envelope
    const contentJson = makeEnvelope(engineId as any, innerContent, {
      meta: { title: subtopic.name },
      rewards: { xp: 10 },
      localization: { language: "en" },
    });

    // Persist game session
    const session = await GameSessionModel.create({
      userId: user.id,
      subtopicId,
      engine: engineId,
      contentJson,
      prefsSnapshot: prefs,
      status: "active",
    });

    return res.json({
      playId: String(session._id),
      engine: engineId,
      contentJson,
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
