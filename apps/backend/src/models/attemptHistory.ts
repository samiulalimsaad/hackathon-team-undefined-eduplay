import mongoose, { Schema, InferSchemaType } from "mongoose";

/**
 * Durable, never-overwritten record of one completed play session. Unlike
 * GameSession (24h TTL scratch buffer) and UserProgress (single overwritten
 * bestScore), this is the append-only log used for history views and for
 * feeding recent-performance signals back into AI content generation.
 */
const attemptHistorySchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    subtopicId: {
      type: Schema.Types.ObjectId,
      ref: "Subtopic",
      required: true,
      index: true,
    },
    topicId: {
      type: Schema.Types.ObjectId,
      ref: "Topic",
      required: true,
    },
    engines: { type: [String], required: true },
    questionResults: {
      type: [
        {
          correct: { type: Boolean, required: true },
          score: { type: Number, required: true },
          engine: { type: String, required: true },
          userAnswer: { type: String },
          correctAnswer: { type: String },
        },
      ],
      required: true,
    },
    aggregateScore: { type: Number, required: true },
    aggregateCorrect: { type: Boolean, required: true },
    xpAwarded: { type: Number, required: true },
  },
  { timestamps: true },
);

attemptHistorySchema.index({ userId: 1, createdAt: -1 });
attemptHistorySchema.index({ userId: 1, subtopicId: 1, createdAt: -1 });

export type AttemptHistory = InferSchemaType<typeof attemptHistorySchema>;

export const AttemptHistoryModel =
  (mongoose.models.AttemptHistory as mongoose.Model<AttemptHistory>) ??
  mongoose.model<AttemptHistory>("AttemptHistory", attemptHistorySchema);
