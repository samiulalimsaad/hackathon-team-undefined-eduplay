import mongoose, { Schema, InferSchemaType } from "mongoose";
import { ENGINES } from "@eduplay/schemas";

/**
 * GameMetadata — the LIGHT, searchable/administrable record for an authored game.
 * Optimized for filtering, analytics, recommendations, and admin listing. The
 * actual game definition lives in a separate GameContent doc referenced by
 * `contentRef` — keeping this collection cheap to query. `engine` is the game
 * TYPE (maps to a frontend template + a content schema).
 */
const gameMetadataSchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: "" },

    /** Game type = the engine template. */
    engine: { type: String, required: true, enum: ENGINES, index: true },

    topicId: { type: Schema.Types.ObjectId, ref: "Topic", index: true },
    subtopicId: {
      type: Schema.Types.ObjectId,
      ref: "Subtopic",
      required: true,
      index: true,
    },

    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "easy",
    },
    /** Estimated play time, seconds. */
    estimatedDuration: { type: Number, default: 60 },
    thumbnail: { type: String, default: "" },

    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    language: { type: String, default: "en" },

    /** Content version (bump on regeneration) + the envelope schemaVersion used. */
    version: { type: Number, default: 1 },
    schemaVersion: { type: String, default: "1.0" },
    /** Which AI model produced the content ("authored" for hand-written fixtures). */
    aiModel: { type: String, default: "authored" },

    /** Pointer to the heavy GameContent document. */
    contentRef: {
      type: Schema.Types.ObjectId,
      ref: "GameContent",
      required: true,
    },
  },
  { timestamps: true },
);

export type GameMetadata = InferSchemaType<typeof gameMetadataSchema>;

export const GameMetadataModel =
  (mongoose.models.GameMetadata as mongoose.Model<GameMetadata>) ??
  mongoose.model<GameMetadata>("GameMetadata", gameMetadataSchema);
