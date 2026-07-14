import mongoose, { Schema, InferSchemaType } from "mongoose";

/**
 * Persisted per-user preferences (the onboarding profile). Mirrors the shared
 * PreferencesSchema in @eduplay/schemas; validated with that schema at the API
 * boundary before write. `onboardedAt` presence marks onboarding complete.
 * userId is the better-auth string id (same convention as Profile).
 */
const userPreferencesSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    preferredCategories: { type: [String], default: [] },
    topicInterests: { type: [String], default: [] },
    subtopicInterests: { type: [String], default: [] },
    difficulty: { type: String, default: "easy" },
    hints: { type: Schema.Types.Mixed, default: {} },
    onboardedAt: { type: Date },
  },
  { timestamps: true },
);

export type UserPreferences = InferSchemaType<typeof userPreferencesSchema>;

export const UserPreferencesModel =
  (mongoose.models.UserPreferences as mongoose.Model<UserPreferences>) ??
  mongoose.model<UserPreferences>("UserPreferences", userPreferencesSchema);
