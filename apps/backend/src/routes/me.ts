import { Router } from "express";
import {
  ProfileModel,
  UserBadgeModel,
  BadgeModel,
  UserSkillModel,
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

    const userSkills = await UserSkillModel.find({
      userId: user.id,
      status: { $ne: "locked" },
    }).lean();
    const skillSummary = {
      totalUnlocked: userSkills.length,
      masterCount: userSkills.filter((s: any) => s.status === "master").length,
      averageMastery:
        userSkills.length > 0
          ? Math.round(
              userSkills.reduce((sum: number, s: any) => sum + ((s.masteryLevel as number) ?? 0), 0) /
                userSkills.length,
            )
          : 0,
    };

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        xp: profile?.xp ?? 0,
        level: profile?.level ?? 1,
      },
      badges,
      skillSummary,
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
