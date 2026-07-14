import { Router } from "express";
import {
  ProfileModel,
  UserBadgeModel,
  BadgeModel,
} from "../models/index.js";
import { requireUser } from "../lib/session.js";

export const meRouter = Router();

// GET /api/me -> the signed-in user's profile (xp/level) and earned badges.
meRouter.get("/", async (req, res) => {
  try {
    const user = await requireUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    // Upsert so a brand-new user gets xp:0, level:1 without overwriting existing.
    const profile = await ProfileModel.findOneAndUpdate(
      { userId: user.id },
      { $setOnInsert: { xp: 0, level: 1 } },
      { upsert: true, new: true },
    ).lean();

    const userBadges = await UserBadgeModel.find({ userId: user.id }).lean();
    const badgeDocs = await BadgeModel.find({
      _id: { $in: userBadges.map((ub: any) => ub.badgeId) },
    }).lean();
    const badges = badgeDocs.map((b: any) => ({
      name: b.name as string,
      criteria: b.criteria as string,
    }));

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        xp: profile?.xp ?? 0,
        level: profile?.level ?? 1,
      },
      badges,
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
