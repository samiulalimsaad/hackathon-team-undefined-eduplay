import { Router } from "express";
import { ObjectId } from "mongodb";
import { ProfileModel } from "../models/index.js";
import { getLeaderboard } from "../lib/leaderboard.js";
import { getRawDb } from "../lib/db.js";

export const leaderboardRouter = Router();

// GET /api/leaderboard -> top 20, enriched with profile level + display name where available.
leaderboardRouter.get("/", async (_req, res) => {
  try {
    const leaderboard = await getLeaderboard();
    const top = await leaderboard.getTopN(20);
    const userIds = top.map((t) => t.userId);

    const profiles = await ProfileModel.find(
      { userId: { $in: userIds } },
      { userId: 1, level: 1 },
    ).lean();
    const levelByUser = new Map<string, number>(
      profiles.map((p: any) => [p.userId as string, (p.level as number) ?? 1]),
    );

    const db = await getRawDb();
    const objectIds = userIds
      .filter((id) => ObjectId.isValid(id))
      .map((id) => new ObjectId(id));
    const users = await db
      .collection("user")
      .find(
        { _id: { $in: objectIds } },
        { projection: { _id: 1, name: 1, isAnonymous: 1 } },
      )
      .toArray();
    const nameByUser = new Map<string, string>(
      users.map((u: any) => {
        const id = (u._id as ObjectId).toString();
        return [id, (u.name as string)?.trim() || `Player${id.slice(0, 4)}`];
      }),
    );
    const isGuestByUser = new Map<string, boolean>(
      users.map((u: any) => [(u._id as ObjectId).toString(), Boolean(u.isAnonymous)]),
    );

    return res.json({
      leaderboard: top.map((t) => ({
        userId: t.userId,
        displayName: nameByUser.get(t.userId) ?? "Player",
        score: t.score,
        level: levelByUser.get(t.userId) ?? 1,
        isGuest: isGuestByUser.get(t.userId) ?? false,
      })),
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
