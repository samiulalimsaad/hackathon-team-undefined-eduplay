import mongoose, { Schema, InferSchemaType } from "mongoose";

const userBadgeSchema = new Schema(
  {
    userId: { type: String, required: true },
    badgeId: { type: Schema.Types.ObjectId, ref: "Badge", required: true },
  },
  { timestamps: true },
);

userBadgeSchema.index({ userId: 1, badgeId: 1 }, { unique: true });

export type UserBadge = InferSchemaType<typeof userBadgeSchema>;

export const UserBadgeModel =
  (mongoose.models.UserBadge as mongoose.Model<UserBadge>) ??
  mongoose.model<UserBadge>("UserBadge", userBadgeSchema);
