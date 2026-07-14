import { Router } from "express";
import { PreferencesSchema } from "@eduplay/schemas";
import { UserPreferencesModel } from "../models/index.js";
import { requireUser } from "../lib/session.js";

export const preferencesRouter = Router();

// GET /api/preferences -> this user's saved prefs (+ onboarded flag), or null.
preferencesRouter.get("/", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const doc = await UserPreferencesModel.findOne({ userId: user.id }).lean();
    if (!doc) return res.json({ preferences: null, onboarded: false });

    return res.json({
      preferences: {
        preferredCategories: doc.preferredCategories ?? [],
        topicInterests: doc.topicInterests ?? [],
        subtopicInterests: doc.subtopicInterests ?? [],
        difficulty: doc.difficulty ?? "easy",
        hints: doc.hints ?? {},
      },
      onboarded: Boolean(doc.onboardedAt),
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});

// PUT /api/preferences -> validate + upsert. First write stamps onboardedAt.
preferencesRouter.put("/", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const parsed = PreferencesSchema.safeParse(req.body);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: "Invalid preferences", issues: parsed.error.issues });
    }

    const prefs = parsed.data;
    const doc = await UserPreferencesModel.findOneAndUpdate(
      { userId: user.id },
      {
        $set: { ...prefs },
        $setOnInsert: { onboardedAt: new Date() },
      },
      { upsert: true, new: true },
    ).lean();

    return res.json({
      preferences: {
        preferredCategories: doc?.preferredCategories ?? [],
        topicInterests: doc?.topicInterests ?? [],
        subtopicInterests: doc?.subtopicInterests ?? [],
        difficulty: doc?.difficulty ?? "easy",
        hints: doc?.hints ?? {},
      },
      onboarded: Boolean(doc?.onboardedAt),
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
