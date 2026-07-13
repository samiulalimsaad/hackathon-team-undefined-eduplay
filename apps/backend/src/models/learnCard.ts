import mongoose, { Schema, InferSchemaType } from "mongoose";

const learnCardSchema = new Schema(
  {
    subtopicId: {
      type: Schema.Types.ObjectId,
      ref: "Subtopic",
      required: true,
    },
    markdown: { type: String, required: true },
  },
  { timestamps: true },
);

export type LearnCard = InferSchemaType<typeof learnCardSchema>;

export const LearnCardModel =
  (mongoose.models.LearnCard as mongoose.Model<LearnCard>) ??
  mongoose.model<LearnCard>("LearnCard", learnCardSchema);
