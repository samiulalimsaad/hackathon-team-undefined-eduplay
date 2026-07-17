import {
  ENGINE_SCHEMAS,
  LayoutMatchResultSchema,
  CodeAssemblerResultSchema,
  BugHunterResultSchema,
  MemoryMatchResultSchema,
  MatchConnectResultSchema,
  SequenceBuilderResultSchema,
  SortCategorizeResultSchema,
  SequenceSortResultSchema,
  SwapPairsResultSchema,
  FillTheBlankResultSchema,
  JigsawAssemblyResultSchema,
  PathConnectResultSchema,
  envelopeContent,
  type Engine,
  type LayoutMatch,
  type CodeAssembler,
  type MemoryMatch,
  type MatchConnect,
  type SequenceBuilder,
  type SortCategorize,
  type SequenceSort,
  type SwapPairs,
  type FillTheBlank,
  type JigsawAssembly,
  type PathConnect,
  type ScoringConfig,
} from "@eduplay/schemas";
import type { BugHunter } from "@eduplay/schemas";

export interface ScoreOutcome {
  valid: boolean;
  correct: boolean;
  score: number;
}

/**
 * Migrate pre-2.0 memory-match content (plain string a/b faces) to the current
 * CardFace shape, so old GameSession records still validate and score.
 */
function migrateMemoryMatchContent(raw: unknown): unknown {
  if (!raw || typeof raw !== "object" || !Array.isArray((raw as any).pairs)) {
    return raw;
  }
  const c = raw as { pairs: Array<{ a: unknown; b: unknown; [k: string]: unknown }> };
  return {
    ...c,
    pairs: c.pairs.map((p) =>
      typeof p.a === "string"
        ? { ...p, a: { type: "text", value: p.a }, b: { type: "text", value: p.b } }
        : p,
    ),
  };
}

/**
 * SERVER-SIDE re-validation seam. The client submits only a raw result (never a
 * score). We re-validate the stored content, re-derive correctness, and return a
 * server-computed score. No client-provided score field is ever trusted.
 */
export function scoreResult(
  engine: Engine,
  contentJson: unknown,
  rawResult: unknown,
): ScoreOutcome {
  // Accept both an envelope and a bare content payload (migration-safe), then
  // validate the inner content against its engine schema — throw if corrupt.
  let raw = envelopeContent(contentJson);
  if (engine === "memory-match") raw = migrateMemoryMatchContent(raw);
  const content = ENGINE_SCHEMAS[engine].parse(raw);

  switch (engine) {
    case "layout-match": {
      const c = content as LayoutMatch;
      const result = LayoutMatchResultSchema.parse(rawResult);
      const correct = Object.entries(c.solution).every(
        ([k, v]) => result.chosen[k as keyof typeof result.chosen] === v,
      );
      return { valid: true, correct, score: correct ? 100 : 0 };
    }
    case "code-assembler": {
      const c = content as CodeAssembler;
      const result = CodeAssemblerResultSchema.parse(rawResult);
      const correct =
        result.order.length === c.correctOrder.length &&
        result.order.every((id, i) => id === c.correctOrder[i]);
      return { valid: true, correct, score: correct ? 100 : 0 };
    }
    case "bug-hunter": {
      const c = content as BugHunter;
      const result = BugHunterResultSchema.parse(rawResult);
      const correct = result.pickedLineId === c.buggyLineId;
      return { valid: true, correct, score: correct ? 100 : 0 };
    }
    case "memory-match": {
      const c = content as MemoryMatch;
      const result = MemoryMatchResultSchema.parse(rawResult);
      // Correct = every pair matched, exactly (no phantom ids).
      const need = new Set(c.pairs.map((p) => p.id));
      const got = new Set(result.matchedPairIds);
      const correct =
        got.size === need.size && [...need].every((id) => got.has(id));
      // Server-computed score from the result stats.
      const defaults: Required<ScoringConfig> = {
        basePerMatch: 100,
        comboMultiplier: 1.5,
        timeBonus: true,
        movePenalty: 5,
      }
      const scoring = { ...defaults, ...c.scoring }
      const basePerMatch = scoring.basePerMatch
      const comboMultiplier = scoring.comboMultiplier
      const movePenalty = scoring.movePenalty
      const timeBonus = scoring.timeBonus

      let matchPoints = result.matchedPairIds.length * basePerMatch;
      let comboBonus = 0;
      if (result.comboMax > 1) {
        for (let i = 0; i < result.comboMax; i++) {
          comboBonus += basePerMatch * Math.pow(comboMultiplier, i);
        }
        comboBonus -= basePerMatch;
      }
      // Time bonus: 10 points per second under par (par = 10s per pair)
      const parMs = c.pairs.length * 10_000;
      const timeBonusPoints =
        timeBonus && result.timeMs < parMs
          ? Math.round(((parMs - result.timeMs) / 1000) * 10)
          : 0;
      const extraMoves = Math.max(0, result.moves - c.pairs.length);
      const movePenaltyPoints = extraMoves * movePenalty;
      const score = Math.max(
        0,
        Math.round(
          matchPoints + comboBonus + timeBonusPoints - movePenaltyPoints,
        ),
      );

      return { valid: true, correct, score };
    }
    case "match-connect": {
      const c = content as MatchConnect;
      const result = MatchConnectResultSchema.parse(rawResult);
      // Compare connection SETS (order-independent) via canonical keys.
      const key = (x: { leftId: string; rightId: string }) =>
        `${x.leftId}->${x.rightId}`;
      const need = new Set(c.solution.map(key));
      const got = new Set(result.connections.map(key));
      const correct =
        got.size === need.size && [...need].every((k) => got.has(k));
      return { valid: true, correct, score: correct ? 100 : 0 };
    }
    case "sequence-builder": {
      const c = content as SequenceBuilder;
      const result = SequenceBuilderResultSchema.parse(rawResult);
      const correct =
        result.order.length === c.correctOrder.length &&
        result.order.every((id, i) => id === c.correctOrder[i]);
      return { valid: true, correct, score: correct ? 100 : 0 };
    }
    case "sort-categorize": {
      const c = content as SortCategorize;
      const result = SortCategorizeResultSchema.parse(rawResult);
      const key = new Map(c.items.map((it) => [it.id, it.categoryId]));
      const correct =
        result.placements.length === c.items.length &&
        result.placements.every((p) => key.get(p.itemId) === p.categoryId);
      return { valid: true, correct, score: correct ? 100 : 0 };
    }
    case "sequence-sort": {
      const c = content as SequenceSort;
      const result = SequenceSortResultSchema.parse(rawResult);
      const correct =
        result.order.length === c.correctOrder.length &&
        result.order.every((id, i) => id === c.correctOrder[i]);
      return { valid: true, correct, score: correct ? 100 : 0 };
    }
    case "swap-pairs": {
      const c = content as SwapPairs;
      const result = SwapPairsResultSchema.parse(rawResult);
      const correct =
        result.finalOrder.length === c.correctOrder.length &&
        result.finalOrder.every((id, i) => id === c.correctOrder[i]);
      return { valid: true, correct, score: correct ? 100 : 0 };
    }
    case "fill-the-blank": {
      const c = content as FillTheBlank;
      const result = FillTheBlankResultSchema.parse(rawResult);
      const correct = Object.entries(c.solution).every(
        ([blankId, tokenId]) => result.filled[blankId] === tokenId,
      );
      return { valid: true, correct, score: correct ? 100 : 0 };
    }
    case "jigsaw-assembly": {
      const c = content as JigsawAssembly;
      const result = JigsawAssemblyResultSchema.parse(rawResult);
      const correct = c.slots.every(
        (slot) => result.placements[slot.id] === slot.acceptsPieceId,
      );
      return { valid: true, correct, score: correct ? 100 : 0 };
    }
    case "path-connect": {
      const c = content as PathConnect;
      const result = PathConnectResultSchema.parse(rawResult);
      const correct =
        result.path.length === c.correctPath.length &&
        result.path.every((id, i) => id === c.correctPath[i]);
      return { valid: true, correct, score: correct ? 100 : 0 };
    }
    default: {
      // Exhaustiveness guard.
      const _never: never = engine;
      throw new Error(`Unknown engine: ${_never as string}`);
    }
  }
}

/** Centralized XP policy: 10 XP for a perfect score, proportional otherwise. */
export function xpForScore(score: number): number {
  return Math.round(score / 10);
}
