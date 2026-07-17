import mongoose, { Schema, InferSchemaType } from "mongoose";

/**
 * GameShell — stores available game engine metadata in the database.
 * This makes the engine registry configurable without code changes.
 * Each game shell defines an engine type that can be selected by the AI
 * or chosen by the user.
 */
const gameShellSchema = new Schema(
  {
    engineId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    name: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, required: true },
    categories: { type: [String], required: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type GameShell = InferSchemaType<typeof gameShellSchema>;

export const GameShellModel =
  (mongoose.models.GameShell as mongoose.Model<GameShell>) ??
  mongoose.model<GameShell>("GameShell", gameShellSchema);
