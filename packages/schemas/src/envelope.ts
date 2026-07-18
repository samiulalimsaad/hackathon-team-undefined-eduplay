import { z } from "zod";
import { EngineSchema, type Engine } from "./engine.js";
import { LayoutMatchSchema } from "./layoutMatch.js";
import { CodeAssemblerSchema } from "./codeAssembler.js";
import { BugHunterSchema } from "./bugHunter.js";
import { MemoryMatchSchema } from "./memoryMatch.js";
import { MatchConnectSchema } from "./matchConnect.js";
import { SequenceBuilderSchema } from "./sequenceBuilder.js";
import { SortCategorizeSchema } from "./sortCategorize.js";
import { SequenceSortSchema } from "./sequenceSort.js";
import { SwapPairsSchema } from "./swapPairs.js";
import { FillTheBlankSchema } from "./fillTheBlank.js";
import { JigsawAssemblySchema } from "./jigsawAssembly.js";
import { PathConnectSchema } from "./pathConnect.js";
import { TreasureHuntSchema } from "./treasureHunt.js";
import { MazeExplorerSchema } from "./mazeExplorer.js";
import { HiddenObjectChallengeSchema } from "./hiddenObjectChallenge.js";
import { PitStopOrderSchema } from "./pitStopOrder.js";
import { CircuitWireSchema } from "./circuitWire.js";
import { BananaSplitRaceSchema } from "./bananaSplitRace.js";
import { LaneRacerSchema } from "./laneRacer.js";

/**
 * UNIVERSAL GAME ENVELOPE
 * =======================
 * The single stored/rendered shape for every game. It wraps a tight, per-engine
 * `content` payload (the only thing the AI generates) inside cross-cutting fields
 * that are the SAME for every engine: meta, levels, rewards, timers, assets,
 * audio, accessibility, localization, and an open `ext` bag for the future.
 *
 * Design rules:
 * - Only `schemaVersion`, `engine`, and `content` are required. Everything else
 *   is optional, so a single-screen MVP game stays tiny while the schema still
 *   "supports" the full universal feature set.
 * - The AI NEVER emits an envelope (and never JSX/HTML) — it emits only inner
 *   `content` for one engine. The server assembles the envelope deterministically
 *   (see makeEnvelope). This keeps validation tight and generation reliable.
 * - Changes must be ADDITIVE. Bump `schemaVersion` only on a breaking content
 *   change; readers branch on it to migrate.
 */

export const SCHEMA_VERSION = "2.0" as const;

/** Presentation metadata for the game instance (title/instructions shown in UI). */
export const GameMetaSchema = z.object({
  title: z.string().optional(),
  prompt: z.string().optional(),
  objective: z.string().optional(),
  instructions: z.string().optional(),
});
export type GameMeta = z.infer<typeof GameMetaSchema>;

/** What the player earns. Scoring is server-authoritative; these are the caps
 * the server may award, plus display achievements. */
export const RewardsSchema = z.object({
  xp: z.number().int().nonnegative().optional(),
  coins: z.number().int().nonnegative().optional(),
  achievements: z.array(z.string()).optional(),
});
export type Rewards = z.infer<typeof RewardsSchema>;

/** Optional per-game countdown. Engines may honor it; MVP engines ignore it. */
export const TimerSchema = z.object({
  seconds: z.number().int().positive(),
});
export type Timer = z.infer<typeof TimerSchema>;

/** A referenced media asset (image/sprite/etc.). URL or data-uri; renderer decides. */
export const AssetSchema = z.object({
  id: z.string(),
  kind: z.enum(["image", "audio", "sprite", "icon", "other"]).default("other"),
  src: z.string(),
  alt: z.string().optional(),
});
export type Asset = z.infer<typeof AssetSchema>;

/** Optional sound design: sfx map + background music track. */
export const AudioSchema = z.object({
  music: z.string().optional(),
  sfx: z.record(z.string(), z.string()).optional(),
});
export type Audio = z.infer<typeof AudioSchema>;

/** Accessibility hints the renderer can apply (a11y is a first-class field, not
 * an afterthought). All optional and additive. */
export const AccessibilitySchema = z.object({
  reducedMotion: z.boolean().optional(),
  highContrast: z.boolean().optional(),
  ariaLabel: z.string().optional(),
  captions: z.boolean().optional(),
});
export type Accessibility = z.infer<typeof AccessibilitySchema>;

/** Localization: the content language + optional per-locale string overrides. */
export const LocalizationSchema = z.object({
  language: z.string().default("en"),
  /** locale -> { key -> translated string } for meta/UI strings. */
  strings: z.record(z.string(), z.record(z.string(), z.string())).optional(),
});
export type Localization = z.infer<typeof LocalizationSchema>;

/**
 * Optional multi-level container (forward-compat). A single-screen game uses the
 * top-level `content`; a multi-level game may instead enumerate `levels`, each
 * carrying its own engine content and objectives. MVP engines use single `content`.
 */
export const LevelSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  objective: z.string().optional(),
  /** The engine content for this level (validated against the engine at use). */
  content: z.unknown(),
  rewards: RewardsSchema.optional(),
  timer: TimerSchema.optional(),
});
export type Level = z.infer<typeof LevelSchema>;

/** The cross-cutting envelope fields shared by every engine variant. */
const envelopeCommon = {
  schemaVersion: z.string().default(SCHEMA_VERSION),
  meta: GameMetaSchema.optional(),
  levels: z.array(LevelSchema).optional(),
  rewards: RewardsSchema.optional(),
  timer: TimerSchema.optional(),
  assets: z.array(AssetSchema).optional(),
  audio: AudioSchema.optional(),
  accessibility: AccessibilitySchema.optional(),
  localization: LocalizationSchema.optional(),
  /** Forward-compat bag — new signals ride here without a schema bump. */
  ext: z.record(z.string(), z.unknown()).optional(),
};

/** Build one discriminated envelope variant: common fields + engine + its content. */
function envelopeVariant<E extends Engine, S extends z.ZodTypeAny>(
  engine: E,
  contentSchema: S,
) {
  return z.object({
    ...envelopeCommon,
    engine: z.literal(engine),
    content: contentSchema,
  });
}

/**
 * The universal envelope — a discriminated union on `engine`, so each variant
 * validates its own `content` shape while sharing the cross-cutting fields.
 */
export const GameEnvelopeSchema = z.discriminatedUnion("engine", [
  envelopeVariant("layout-match", LayoutMatchSchema),
  envelopeVariant("code-assembler", CodeAssemblerSchema),
  envelopeVariant("bug-hunter", BugHunterSchema),
  envelopeVariant("memory-match", MemoryMatchSchema),
  envelopeVariant("match-connect", MatchConnectSchema),
  envelopeVariant("sequence-builder", SequenceBuilderSchema),
  envelopeVariant("sort-categorize", SortCategorizeSchema),
  envelopeVariant("sequence-sort", SequenceSortSchema),
  envelopeVariant("swap-pairs", SwapPairsSchema),
  envelopeVariant("fill-the-blank", FillTheBlankSchema),
  envelopeVariant("jigsaw-assembly", JigsawAssemblySchema),
  envelopeVariant("path-connect", PathConnectSchema),
  envelopeVariant("treasure-hunt", TreasureHuntSchema),
  envelopeVariant("maze-explorer", MazeExplorerSchema),
  envelopeVariant("hidden-object-challenge", HiddenObjectChallengeSchema),
  envelopeVariant("pit-stop-order", PitStopOrderSchema),
  envelopeVariant("circuit-wire", CircuitWireSchema),
  envelopeVariant("banana-split-race", BananaSplitRaceSchema),
  envelopeVariant("lane-racer", LaneRacerSchema),
]);
export type GameEnvelope = z.infer<typeof GameEnvelopeSchema>;

/** Parse+validate a full envelope. Throws (ZodError) on failure. */
export function parseEnvelope(raw: unknown): GameEnvelope {
  return GameEnvelopeSchema.parse(raw);
}

/** Type guard: does this value look like an envelope (vs. a bare inner content)? */
export function isEnvelope(raw: unknown): raw is { engine: Engine; content: unknown } {
  return (
    !!raw &&
    typeof raw === "object" &&
    "engine" in raw &&
    "content" in raw &&
    EngineSchema.safeParse((raw as { engine: unknown }).engine).success
  );
}

/**
 * Return the inner engine content whether `raw` is a full envelope or already a
 * bare content payload. This is the migration-safe seam: server scoring and the
 * frontend renderer call it before validating against ENGINE_SCHEMAS[engine],
 * so both old (bare) and new (enveloped) records work.
 */
export function envelopeContent(raw: unknown): unknown {
  return isEnvelope(raw) ? raw.content : raw;
}

/** Options for assembling an envelope around AI/authored inner content. */
export interface MakeEnvelopeOptions {
  meta?: GameMeta;
  rewards?: Rewards;
  timer?: Timer;
  assets?: Asset[];
  audio?: Audio;
  accessibility?: Accessibility;
  localization?: Localization;
  ext?: Record<string, unknown>;
}

/**
 * Assemble a validated envelope from an engine + its inner content. Used by the
 * play route (wrap AI output) and the seed script (wrap authored content) so the
 * stored shape is always a valid, versioned envelope.
 */
export function makeEnvelope(
  engine: Engine,
  content: unknown,
  opts: MakeEnvelopeOptions = {},
): GameEnvelope {
  return parseEnvelope({
    schemaVersion: SCHEMA_VERSION,
    engine,
    content,
    ...opts,
  });
}
