import { Router } from "express";
import { ProfileModel } from "../models/index.js";
import { getLeaderboard } from "../lib/leaderboard.js";

export const leaderboardRouter = Router();

// GET /api/leaderboard -> top 20, enriched with profile level where available.
leaderboardRouter.get("/", async (_req, res) => {
  try {
    const leaderboard = await getLeaderboard();
    const top = await leaderboard.getTopN(20);

    const profiles = await ProfileModel.find(
      { userId: { $in: top.map((t) => t.userId) } },
      { userId: 1, level: 1 },
    ).lean();
    const levelByUser = new Map<string, number>(
      profiles.map((p: any) => [p.userId as string, (p.level as number) ?? 1]),
    );

    return res.json({
      leaderboard: top.map((t) => ({
        userId: t.userId,
        score: t.score,
        level: levelByUser.get(t.userId) ?? 1,
      })),
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
