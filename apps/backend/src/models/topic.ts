import mongoose, { Schema, InferSchemaType } from "mongoose";

const topicSchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
  },
  { timestamps: true },
);

export type Topic = InferSchemaType<typeof topicSchema>;

export const TopicModel =
  (mongoose.models.Topic as mongoose.Model<Topic>) ??
  mongoose.model<Topic>("Topic", topicSchema);
