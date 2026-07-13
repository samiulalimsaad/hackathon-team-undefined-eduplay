import mongoose, { Schema, InferSchemaType } from "mongoose";

const subtopicSchema = new Schema(
  {
    topicId: { type: Schema.Types.ObjectId, ref: "Topic", required: true },
    name: { type: String, required: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export type Subtopic = InferSchemaType<typeof subtopicSchema>;

export const SubtopicModel =
  (mongoose.models.Subtopic as mongoose.Model<Subtopic>) ??
  mongoose.model<Subtopic>("Subtopic", subtopicSchema);
