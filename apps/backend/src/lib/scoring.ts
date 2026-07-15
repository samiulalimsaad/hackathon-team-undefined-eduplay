import {
  ENGINE_SCHEMAS,
  LayoutMatchResultSchema,
  CodeAssemblerResultSchema,
  BugHunterResultSchema,
  MemoryMatchResultSchema,
  MatchConnectResultSchema,
  envelopeContent,
  type Engine,
  type LayoutMatch,
  type CodeAssembler,
  type MemoryMatch,
  type MatchConnect,
} from "@eduplay/schemas";
import type { BugHunter } from "@eduplay/schemas";

export interface ScoreOutcome {
  valid: boolean;
  correct: boolean;
  score: number;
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
  const content = ENGINE_SCHEMAS[engine].parse(envelopeContent(contentJson));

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
      return { valid: true, correct, score: correct ? 100 : 0 };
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
