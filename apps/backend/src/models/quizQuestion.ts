import mongoose, { Schema, InferSchemaType } from "mongoose";

const quizQuestionSchema = new Schema(
  {
    subtopicId: {
      type: Schema.Types.ObjectId,
      ref: "Subtopic",
      required: true,
    },
    question: { type: String, required: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true },
    explanation: { type: String },
  },
  { timestamps: true },
);

export type QuizQuestion = InferSchemaType<typeof quizQuestionSchema>;

export const QuizQuestionModel =
  (mongoose.models.QuizQuestion as mongoose.Model<QuizQuestion>) ??
  mongoose.model<QuizQuestion>("QuizQuestion", quizQuestionSchema);
