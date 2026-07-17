import mongoose, { Schema, InferSchemaType } from "mongoose";

/**
 * Persisted "Career Path": a user-named tree of career items, each with
 * chosen subtopics (optionally AI-suggested, with a short rationale).
 * Embedded subdocuments — items/subtopics are always read/written with
 * their parent path, never queried independently.
 */
const careerSubtopicSchema = new Schema(
  {
    name: { type: String, required: true },
    rationale: String,
    aiGenerated: { type: Boolean, default: false },
  },
  { _id: true, timestamps: false },
);

const careerItemSchema = new Schema(
  {
    name: { type: String, required: true },
    aiGenerated: { type: Boolean, default: false },
    subtopics: { type: [careerSubtopicSchema], default: [] },
  },
  { _id: true, timestamps: false },
);

const careerPathSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    items: { type: [careerItemSchema], default: [] },
  },
  { timestamps: true },
);
careerPathSchema.index({ userId: 1, updatedAt: -1 });

export type CareerPath = InferSchemaType<typeof careerPathSchema>;

export const CareerPathModel =
  (mongoose.models.CareerPath as mongoose.Model<CareerPath>) ??
  mongoose.model<CareerPath>("CareerPath", careerPathSchema);
