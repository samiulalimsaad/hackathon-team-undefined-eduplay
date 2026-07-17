import { Router } from "express";
import { ProfileModel } from "../models/index.js";
import { requireUser } from "../lib/session.js";

export const selfEvaluationRouter = Router();

// GET /api/self-evaluation -> the signed-in user's self-evaluation scores.
selfEvaluationRouter.get("/", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const profile = await ProfileModel.findOne({ userId: user.id }).lean();
    return res.json({ selfEvaluation: profile?.selfEvaluation ?? null });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});

// PUT /api/self-evaluation -> upsert the user's self-evaluation scores.
selfEvaluationRouter.put("/", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { learningProblems, skills, consistency } = req.body;

    // Validate all three scores are present and within range
    const scores = { learningProblems, skills, consistency };
    for (const [key, value] of Object.entries(scores)) {
      if (typeof value !== "number" || value < 1 || value > 5) {
        return res.status(400).json({
          error: `${key} must be a number between 1 and 5`,
        });
      }
    }

    const profile = await ProfileModel.findOneAndUpdate(
      { userId: user.id },
      { $set: { selfEvaluation: scores } },
      { upsert: true, new: true },
    ).lean();

    return res.json({ selfEvaluation: profile?.selfEvaluation });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
