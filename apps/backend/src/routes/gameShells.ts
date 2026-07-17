import { Router } from "express";
import { GameShellModel } from "../models/index.js";

export const gameShellsRouter = Router();

// GET /api/game-shells -> all active game shells
gameShellsRouter.get("/", async (_req, res) => {
  try {
    const shells = await GameShellModel.find({ active: true })
      .sort({ engineId: 1 })
      .lean();

    return res.json({
      gameShells: shells.map((s) => ({
        engineId: s.engineId,
        name: s.name,
        description: s.description,
        icon: s.icon,
        categories: s.categories,
      })),
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
