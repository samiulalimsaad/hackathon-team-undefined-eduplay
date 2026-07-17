import mongoose, { Schema, InferSchemaType } from "mongoose";

const subtopicSchema = new Schema(
  {
    topicId: { type: Schema.Types.ObjectId, ref: "Topic", required: true },
    name: { type: String, required: true },
    order: { type: Number, default: 0 },
    // Engines valid for this subtopic. At play-start one is chosen from the
    // intersection with the user's preferred categories. Defaults to all so
    // existing seeded subtopics keep working with zero migration.
    validEngines: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

export type Subtopic = InferSchemaType<typeof subtopicSchema>;

export const SubtopicModel =
  (mongoose.models.Subtopic as mongoose.Model<Subtopic>) ??
  mongoose.model<Subtopic>("Subtopic", subtopicSchema);
