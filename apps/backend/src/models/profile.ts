import mongoose, { Schema, InferSchemaType } from "mongoose";

const profileSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 },
    selfEvaluation: {
      learningProblems: { type: Number, min: 1, max: 5 },
      skills: { type: Number, min: 1, max: 5 },
      consistency: { type: Number, min: 1, max: 5 },
    },
  },
  { timestamps: true },
);

export type Profile = InferSchemaType<typeof profileSchema>;

export const ProfileModel =
  (mongoose.models.Profile as mongoose.Model<Profile>) ??
  mongoose.model<Profile>("Profile", profileSchema);
