import mongoose, { Schema, InferSchemaType } from "mongoose";

/**
 * GameContent — the heavy, AI/authored game DEFINITION, stored separately from
 * its searchable metadata (see GameMetadata). `envelopeJson` is a full universal
 * envelope (@eduplay/schemas GameEnvelopeSchema); everything needed to render the
 * game lives here. Referenced by GameMetadata.contentRef so lists/search/admin
 * never have to load the large JSON.
 */
const gameContentSchema = new Schema(
  {
    envelopeJson: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
);

export type GameContent = InferSchemaType<typeof gameContentSchema>;

export const GameContentModel =
  (mongoose.models.GameContent as mongoose.Model<GameContent>) ??
  mongoose.model<GameContent>("GameContent", gameContentSchema);
