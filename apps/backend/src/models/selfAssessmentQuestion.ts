import mongoose, { Schema, InferSchemaType } from "mongoose";

const selfAssessmentQuestionSchema = new Schema(
  {
    subtopicId: {
      type: Schema.Types.ObjectId,
      ref: "Subtopic",
      required: true,
    },
    question: { type: String, required: true },
    levels: {
      type: [
        {
          score: { type: Number, required: true, min: 1, max: 5 },
          description: { type: String, required: true },
        },
      ],
      required: true,
    },
  },
  { timestamps: true },
);

export type SelfAssessmentQuestion = InferSchemaType<typeof selfAssessmentQuestionSchema>;

export const SelfAssessmentQuestionModel =
  (mongoose.models.SelfAssessmentQuestion as mongoose.Model<SelfAssessmentQuestion>) ??
  mongoose.model<SelfAssessmentQuestion>("SelfAssessmentQuestion", selfAssessmentQuestionSchema);
