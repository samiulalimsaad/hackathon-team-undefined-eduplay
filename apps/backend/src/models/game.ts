import mongoose, { Schema, InferSchemaType } from "mongoose";
import { ENGINES } from "@eduplay/schemas";

const gameSchema = new Schema(
  {
    subtopicId: {
      type: Schema.Types.ObjectId,
      ref: "Subtopic",
      required: true,
    },
    engine: { type: String, required: true, enum: ENGINES },
    contentJson: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
);

export type Game = InferSchemaType<typeof gameSchema>;

export const GameModel =
  (mongoose.models.Game as mongoose.Model<Game>) ??
  mongoose.model<Game>("Game", gameSchema);
