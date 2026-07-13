import mongoose, { Schema, InferSchemaType } from "mongoose";

const userProgressSchema = new Schema(
  {
    userId: { type: String, required: true },
    subtopicId: {
      type: Schema.Types.ObjectId,
      ref: "Subtopic",
      required: true,
    },
    completed: { type: Boolean, default: false },
    bestScore: { type: Number, default: 0 },
  },
  { timestamps: true },
);

userProgressSchema.index({ userId: 1, subtopicId: 1 }, { unique: true });

export type UserProgress = InferSchemaType<typeof userProgressSchema>;

export const UserProgressModel =
  (mongoose.models.UserProgress as mongoose.Model<UserProgress>) ??
  mongoose.model<UserProgress>("UserProgress", userProgressSchema);
