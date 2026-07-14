import mongoose, { Schema, InferSchemaType } from "mongoose";
import { ENGINES } from "@eduplay/schemas";

/**
 * A single personalized play instance. Because content is generated fresh per
 * play (no cache) it can't live on the shared Game doc — this is the per-play
 * record that /api/score re-validates against (server-authoritative scoring).
 * `prefsSnapshot` records the effective preferences used, for audit/debug.
 * TTL index self-cleans abandoned sessions after 24h.
 */
const gameSessionSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    subtopicId: {
      type: Schema.Types.ObjectId,
      ref: "Subtopic",
      required: true,
      index: true,
    },
    engine: { type: String, enum: ENGINES, required: true },
    contentJson: { type: Schema.Types.Mixed, required: true },
    prefsSnapshot: { type: Schema.Types.Mixed },
    status: { type: String, enum: ["active", "scored"], default: "active" },
  },
  { timestamps: true },
);

// Self-clean abandoned/old sessions 24h after creation.
gameSessionSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 });

export type GameSession = InferSchemaType<typeof gameSessionSchema>;

export const GameSessionModel =
  (mongoose.models.GameSession as mongoose.Model<GameSession>) ??
  mongoose.model<GameSession>("GameSession", gameSessionSchema);
