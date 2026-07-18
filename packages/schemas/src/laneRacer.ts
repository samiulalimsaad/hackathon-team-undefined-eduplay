import { z } from "zod";

/**
 * Lane Racer — read the prompt at each segment and pick the correct lane to
 * keep the car on the track. A racing-flavored path-choice engine: a
 * linear sequence of `segments`, each with a question and 2-4 lane options.
 * The server re-derives the final score by comparing the player's chosen
 * lane per segment against `correctLaneId`. Two wrong lane picks in a row
 * crashes the run (still scored, but capped).
 */

export const LaneOptionSchema = z.object({
  id: z.string(),
  label: z.string(),
});
export type LaneOption = z.infer<typeof LaneOptionSchema>;

export const LaneSegmentSchema = z.object({
  id: z.string(),
  question: z.string(),
  /** 2-4 lane options for this segment. The first lane is "stay in current lane". */
  lanes: z.array(LaneOptionSchema).min(2).max(4),
  correctLaneId: z.string(),
});
export type LaneSegment = z.infer<typeof LaneSegmentSchema>;

export const LaneRacerSchema = z.object({
  prompt: z.string().optional(),
  segments: z.array(LaneSegmentSchema).min(4).max(7),
});
export type LaneRacer = z.infer<typeof LaneRacerSchema>;

/** Raw result the client submits (never a score) — server re-validates. */
export const LaneRacerResultSchema = z.object({
  /** Map of segmentId -> chosen laneId (one entry per segment the player reached). */
  choices: z.record(z.string(), z.string()),
});
export type LaneRacerResult = z.infer<typeof LaneRacerResultSchema>;
