import mongoose, { Schema, InferSchemaType } from "mongoose";

const userSkillSchema = new Schema(
  {
    userId: { type: String, required: true },
    topicId: {
      type: Schema.Types.ObjectId,
      ref: "Topic",
      required: true,
    },
    status: {
      type: String,
      enum: [
        "locked",
        "learning",
        "practicing",
        "proficient",
        "advanced",
        "expert",
        "master",
      ],
      default: "locked",
    },
    masteryLevel: { type: Number, default: 0, min: 0, max: 100 },
    bestScore: { type: Number, default: 0 },
    totalAttempts: { type: Number, default: 0 },
    completedSubtopics: { type: Number, default: 0 },
    totalSubtopics: { type: Number, default: 0 },
    xpEarned: { type: Number, default: 0 },
    unlockedAt: { type: Date, default: null },
    favorited: { type: Boolean, default: false },
    lastPracticedAt: { type: Date, default: null },
    masteryFactors: {
      bestScoreFactor: { type: Number, default: 0 },
      completionFactor: { type: Number, default: 0 },
      consistencyFactor: { type: Number, default: 0 },
      volumeFactor: { type: Number, default: 0 },
    },
  },
  { timestamps: true },
);

userSkillSchema.index({ userId: 1, topicId: 1 }, { unique: true });
userSkillSchema.index({ userId: 1, favorited: 1 });
userSkillSchema.index({ userId: 1, updatedAt: -1 });

export type UserSkill = InferSchemaType<typeof userSkillSchema>;

export const UserSkillModel =
  (mongoose.models.UserSkill as mongoose.Model<UserSkill>) ??
  mongoose.model<UserSkill>("UserSkill", userSkillSchema);
