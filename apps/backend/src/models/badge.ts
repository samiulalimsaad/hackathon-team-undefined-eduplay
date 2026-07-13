import mongoose, { Schema, InferSchemaType } from "mongoose";

const badgeSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    criteria: { type: String, required: true },
  },
  { timestamps: true },
);

export type Badge = InferSchemaType<typeof badgeSchema>;

export const BadgeModel =
  (mongoose.models.Badge as mongoose.Model<Badge>) ??
  mongoose.model<Badge>("Badge", badgeSchema);
