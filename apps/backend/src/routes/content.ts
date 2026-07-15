import { Router } from "express";
import { GameMetadataModel, GameContentModel } from "../models/index.js";

export const contentRouter = Router();

// GET /api/content/:subtopicId -> the published game (engine + envelope) for a
// subtopic. Reads the light GameMetadata, then joins the heavy GameContent it
// references. `contentJson` is a universal envelope; the frontend unwraps it.
contentRouter.get("/:subtopicId", async (req, res) => {
  try {
    const meta = await GameMetadataModel.findOne({
      subtopicId: req.params.subtopicId,
      status: "published",
    }).lean();
    if (!meta) {
      return res.status(404).json({ error: "No game for this subtopic" });
    }

    const content = await GameContentModel.findById(meta.contentRef).lean();
    if (!content) {
      return res.status(404).json({ error: "Game content missing" });
    }

    return res.json({
      game: { engine: meta.engine, contentJson: content.envelopeJson },
    });
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});
