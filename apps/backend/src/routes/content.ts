import { Router } from "express";
import { GameModel } from "../models/index.js";

export const contentRouter = Router();

// GET /api/content/:subtopicId -> the game (engine + content) for a subtopic.
contentRouter.get("/:subtopicId", async (req, res) => {
  try {
    const game = await GameModel.findOne({
      subtopicId: req.params.subtopicId,
    }).lean();
    if (!game) {
      return res.status(404).json({ error: "No game for this subtopic" });
    }
    return res.json({
      game: { engine: game.engine, contentJson: game.contentJson },
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
