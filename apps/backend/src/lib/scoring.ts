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
  TreasureHuntResultSchema,
  MazeExplorerResultSchema,
  HiddenObjectChallengeResultSchema,
  PitStopOrderResultSchema,
  CircuitWireResultSchema,
  BananaSplitRaceResultSchema,
  LaneRacerResultSchema,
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
  type TreasureHunt,
  type MazeExplorer,
  type HiddenObjectChallenge,
  type PitStopOrder,
  type CircuitWire,
  type BananaSplitRace,
  type LaneRacer,
  type ScoringConfig,
} from "@eduplay/schemas";
import type { BugHunter } from "@eduplay/schemas";

export interface ScoreOutcome {
  valid: boolean;
  correct: boolean;
  score: number;
  /** Human-readable rendering of what the player submitted. */
  userAnswer: string;
  /** Human-readable rendering of the correct answer. */
  correctAnswer: string;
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
      const stylePairs = (style: Record<string, unknown>) =>
        Object.entries(style)
          .map(([k, v]) => `${k}: ${v}`)
          .join(", ");
      return {
        valid: true,
        correct,
        score: correct ? 100 : 0,
        userAnswer: stylePairs(result.chosen) || "(no changes)",
        correctAnswer: stylePairs(c.solution),
      };
    }
    case "code-assembler": {
      const c = content as CodeAssembler;
      const result = CodeAssemblerResultSchema.parse(rawResult);
      const correct =
        result.order.length === c.correctOrder.length &&
        result.order.every((id, i) => id === c.correctOrder[i]);
      const lineById = new Map(c.shuffledLines.map((l) => [l.id, l.code]));
      const toText = (order: string[]) =>
        order.map((id) => lineById.get(id) ?? id).join(" → ");
      return {
        valid: true,
        correct,
        score: correct ? 100 : 0,
        userAnswer: toText(result.order),
        correctAnswer: toText(c.correctOrder),
      };
    }
    case "bug-hunter": {
      const c = content as BugHunter;
      const result = BugHunterResultSchema.parse(rawResult);
      const correct = result.pickedLineId === c.buggyLineId;
      const lineById = new Map(c.lines.map((l) => [l.id, l.code]));
      return {
        valid: true,
        correct,
        score: correct ? 100 : 0,
        userAnswer: lineById.get(result.pickedLineId) ?? result.pickedLineId,
        correctAnswer: lineById.get(c.buggyLineId) ?? c.buggyLineId,
      };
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

      // Dedupe against real pair ids and cap at pairs.length so a padded
      // `matchedPairIds` array can't inflate points independently of `correct`.
      const matchedCount = Math.min(
        [...got].filter((id) => need.has(id)).length,
        c.pairs.length,
      );
      const clampedComboMax = Math.min(result.comboMax, c.pairs.length);

      let matchPoints = matchedCount * basePerMatch;
      let comboBonus = 0;
      if (clampedComboMax > 1) {
        for (let i = 0; i < clampedComboMax; i++) {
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
        Math.min(
          100,
          Math.round(
            matchPoints + comboBonus + timeBonusPoints - movePenaltyPoints,
          ),
        ),
      );

      return {
        valid: true,
        correct,
        score,
        userAnswer: `Matched ${matchedCount}/${c.pairs.length} pairs`,
        correctAnswer: `All ${c.pairs.length} pairs matched`,
      };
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
      const leftLabel = new Map(c.left.map((n) => [n.id, n.label]));
      const rightLabel = new Map(c.right.map((n) => [n.id, n.label]));
      const toText = (conns: { leftId: string; rightId: string }[]) =>
        conns
          .map((cn) => `${leftLabel.get(cn.leftId) ?? cn.leftId} → ${rightLabel.get(cn.rightId) ?? cn.rightId}`)
          .join("; ");
      return {
        valid: true,
        correct,
        score: correct ? 100 : 0,
        userAnswer: toText(result.connections) || "(no connections)",
        correctAnswer: toText(c.solution),
      };
    }
    case "sequence-builder": {
      const c = content as SequenceBuilder;
      const result = SequenceBuilderResultSchema.parse(rawResult);
      const correct =
        result.order.length === c.correctOrder.length &&
        result.order.every((id, i) => id === c.correctOrder[i]);
      const stepText = new Map(c.steps.map((s) => [s.id, s.text]));
      const toText = (order: string[]) =>
        order.map((id) => stepText.get(id) ?? id).join(" → ");
      return {
        valid: true,
        correct,
        score: correct ? 100 : 0,
        userAnswer: toText(result.order),
        correctAnswer: toText(c.correctOrder),
      };
    }
    case "sort-categorize": {
      const c = content as SortCategorize;
      const result = SortCategorizeResultSchema.parse(rawResult);
      const key = new Map(c.items.map((it) => [it.id, it.categoryId]));
      const correct =
        result.placements.length === c.items.length &&
        result.placements.every((p) => key.get(p.itemId) === p.categoryId);
      const itemLabel = new Map(c.items.map((it) => [it.id, it.label]));
      const categoryLabel = new Map(c.categories.map((cat) => [cat.id, cat.label]));
      const toText = (placements: { itemId: string; categoryId: string }[]) =>
        placements
          .map((p) => `${itemLabel.get(p.itemId) ?? p.itemId}: ${categoryLabel.get(p.categoryId) ?? p.categoryId}`)
          .join("; ");
      return {
        valid: true,
        correct,
        score: correct ? 100 : 0,
        userAnswer: toText(result.placements) || "(no placements)",
        correctAnswer: toText(c.items.map((it) => ({ itemId: it.id, categoryId: it.categoryId }))),
      };
    }
    case "sequence-sort": {
      const c = content as SequenceSort;
      const result = SequenceSortResultSchema.parse(rawResult);
      const correct =
        result.order.length === c.correctOrder.length &&
        result.order.every((id, i) => id === c.correctOrder[i]);
      const stepLabel = new Map(c.steps.map((s) => [s.id, s.label]));
      const toText = (order: string[]) =>
        order.map((id) => stepLabel.get(id) ?? id).join(" → ");
      return {
        valid: true,
        correct,
        score: correct ? 100 : 0,
        userAnswer: toText(result.order),
        correctAnswer: toText(c.correctOrder),
      };
    }
    case "swap-pairs": {
      const c = content as SwapPairs;
      const result = SwapPairsResultSchema.parse(rawResult);
      const correct =
        result.finalOrder.length === c.correctOrder.length &&
        result.finalOrder.every((id, i) => id === c.correctOrder[i]);
      const tileContent = new Map(c.tiles.map((t) => [t.id, t.content]));
      const toText = (order: string[]) =>
        order.map((id) => tileContent.get(id) ?? id).join(" → ");
      return {
        valid: true,
        correct,
        score: correct ? 100 : 0,
        userAnswer: toText(result.finalOrder),
        correctAnswer: toText(c.correctOrder),
      };
    }
    case "fill-the-blank": {
      const c = content as FillTheBlank;
      const result = FillTheBlankResultSchema.parse(rawResult);
      const correct = Object.entries(c.solution).every(
        ([blankId, tokenId]) => result.filled[blankId] === tokenId,
      );
      const tokenText = new Map(c.tokenBank.map((t) => [t.id, t.text]));
      const toText = (filled: Record<string, string>) =>
        c.blankIds
          .map((blankId) => tokenText.get(filled[blankId]) ?? filled[blankId] ?? "(blank)")
          .join("; ");
      return {
        valid: true,
        correct,
        score: correct ? 100 : 0,
        userAnswer: toText(result.filled),
        correctAnswer: toText(c.solution),
      };
    }
    case "jigsaw-assembly": {
      const c = content as JigsawAssembly;
      const result = JigsawAssemblyResultSchema.parse(rawResult);
      const correct = c.slots.every(
        (slot) => result.placements[slot.id] === slot.acceptsPieceId,
      );
      const pieceLabel = new Map(c.pieces.map((p) => [p.id, p.label]));
      const toText = (placements: Record<string, string>) =>
        c.slots
          .map((slot) => `${slot.label ?? slot.id}: ${pieceLabel.get(placements[slot.id]) ?? placements[slot.id] ?? "(empty)"}`)
          .join("; ");
      const solutionPlacements = Object.fromEntries(c.slots.map((s) => [s.id, s.acceptsPieceId]));
      return {
        valid: true,
        correct,
        score: correct ? 100 : 0,
        userAnswer: toText(result.placements),
        correctAnswer: toText(solutionPlacements),
      };
    }
    case "path-connect": {
      const c = content as PathConnect;
      const result = PathConnectResultSchema.parse(rawResult);
      const correct =
        result.path.length === c.correctPath.length &&
        result.path.every((id, i) => id === c.correctPath[i]);
      const nodeLabel = new Map(c.nodes.map((n) => [n.id, n.label]));
      const toText = (path: string[]) =>
        path.map((id) => nodeLabel.get(id) ?? id).join(" → ");
      return {
        valid: true,
        correct,
        score: correct ? 100 : 0,
        userAnswer: toText(result.path),
        correctAnswer: toText(c.correctPath),
      };
    }
    case "treasure-hunt": {
      const c = content as TreasureHunt;
      const result = TreasureHuntResultSchema.parse(rawResult);
      const need = new Set(c.clues.map((cl) => cl.id));
      const got = new Set(result.foundOrder);
      const allFound = got.size === need.size && [...need].every((id) => got.has(id));
      const orderCorrect =
        c.mode === "free" ||
        (() => {
          const expectedOrder = [...c.clues]
            .filter((cl) => cl.order !== undefined)
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            .map((cl) => cl.id);
          return (
            result.foundOrder.length === expectedOrder.length &&
            result.foundOrder.every((id, i) => id === expectedOrder[i])
          );
        })();
      const correct = allFound && orderCorrect;

      const HINT_PENALTY = 8;
      const parMs = c.clues.length * 15_000;
      const timeBonus =
        result.timeMs < parMs ? Math.round(((parMs - result.timeMs) / 1000) * 5) : 0;
      const hintPenalty = result.hintsUsed * HINT_PENALTY;
      const score = correct
        ? Math.max(20, Math.min(100, 100 - hintPenalty + timeBonus))
        : Math.max(0, Math.round((got.size / need.size) * 100) - hintPenalty);

      const clueText = new Map(c.clues.map((cl) => [cl.id, cl.clueText]));
      const toText = (ids: string[]) =>
        ids.map((id) => clueText.get(id) ?? id).join(" → ") || "(none found)";
      return {
        valid: true,
        correct,
        score,
        userAnswer: `${toText(result.foundOrder)} (${result.hintsUsed} hints)`,
        correctAnswer: `All ${c.clues.length} clues${c.mode === "sequential" ? " in order" : ""}`,
      };
    }
    case "maze-explorer": {
      const c = content as MazeExplorer;
      const result = MazeExplorerResultSchema.parse(rawResult);
      const path = result.path;

      // Re-derive legality from the frozen grid instead of trusting the
      // client's `movesUsed`/endpoint: every step must be an orthogonal move
      // onto a non-wall cell, starting exactly at `start`.
      const legalPath =
        path.length >= 1 &&
        path[0].x === c.start.x && path[0].y === c.start.y &&
        path.every((p, i) => {
          if (i === 0) return true;
          const prev = path[i - 1];
          const manhattan = Math.abs(p.x - prev.x) + Math.abs(p.y - prev.y);
          return manhattan === 1 && c.grid[p.y]?.[p.x] !== undefined && c.grid[p.y][p.x] !== "wall";
        });

      const movesUsed = path.length - 1;
      const last = path[path.length - 1];
      const reachedEnd = legalPath && !!last && last.x === c.end.x && last.y === c.end.y;
      const withinLimit = c.moveLimit === undefined || movesUsed <= c.moveLimit;
      const correct = reachedEnd && withinLimit;

      const visitedKeys = new Set(path.map((p) => `${p.x},${p.y}`));
      const totalCollectibles = c.collectibles?.length ?? 0;
      const collectedCount = legalPath
        ? result.collectiblesGathered.filter((k) => visitedKeys.has(k)).length
        : 0;
      const COLLECTIBLE_BONUS = 10;
      const base = correct
        ? 70
        : Math.round((collectedCount / Math.max(1, totalCollectibles || 1)) * 30);
      const collectibleBonus = Math.min(30, collectedCount * COLLECTIBLE_BONUS);
      const score = Math.max(0, Math.min(100, base + (correct ? collectibleBonus : 0)));

      const pointText = (p: { x: number; y: number }) => `(${p.x},${p.y})`;
      return {
        valid: true,
        correct,
        score,
        userAnswer: `Reached ${pointText(last ?? c.start)} in ${movesUsed} moves, ${collectedCount}/${totalCollectibles} collectibles`,
        correctAnswer: `Reach ${pointText(c.end)}${c.moveLimit ? ` within ${c.moveLimit} moves` : ""}`,
      };
    }
    case "hidden-object-challenge": {
      const c = content as HiddenObjectChallenge;
      const result = HiddenObjectChallengeResultSchema.parse(rawResult);
      const need = new Set(c.targets);
      const got = new Set(result.foundIds.filter((id) => need.has(id)));
      const correct = got.size === need.size;

      const MISCLICK_PENALTY = 6;
      const parMs = c.targets.length * 8_000;
      const timeBonus =
        result.timeMs < parMs ? Math.round(((parMs - result.timeMs) / 1000) * 4) : 0;
      const misclickPenalty = result.misclicks * MISCLICK_PENALTY;
      const foundRatio = got.size / need.size;
      const score = Math.max(
        0,
        Math.min(100, Math.round(foundRatio * 100) + (correct ? timeBonus : 0) - misclickPenalty),
      );

      const labelById = new Map(c.objects.map((o) => [o.id, o.label]));
      const toText = (ids: string[]) =>
        ids.map((id) => labelById.get(id) ?? id).join(", ") || "(none found)";
      return {
        valid: true,
        correct,
        score,
        userAnswer: `${toText([...got])} (${result.misclicks} misclicks)`,
        correctAnswer: toText(c.targets),
      };
    }
    case "pit-stop-order": {
      const c = content as PitStopOrder;
      const result = PitStopOrderResultSchema.parse(rawResult);
      const correct =
        result.order.length === c.correctOrder.length &&
        result.order.every((id, i) => id === c.correctOrder[i]);
      const stepLabel = new Map(c.steps.map((s) => [s.id, s.label]));
      const toText = (order: string[]) =>
        order.map((id) => stepLabel.get(id) ?? id).join(" → ");
      return {
        valid: true,
        correct,
        score: correct ? 100 : 0,
        userAnswer: toText(result.order),
        correctAnswer: toText(c.correctOrder),
      };
    }
    case "circuit-wire": {
      const c = content as CircuitWire;
      const result = CircuitWireResultSchema.parse(rawResult);
      // Compare connection SETS (order-independent) via canonical keys.
      const key = (x: { leftId: string; rightId: string }) =>
        `${x.leftId}->${x.rightId}`;
      const need = new Set(c.solution.map(key));
      const got = new Set(result.connections.map(key));
      const correct =
        got.size === need.size && [...need].every((k) => got.has(k));
      const leftLabel = new Map(c.left.map((n) => [n.id, n.label]));
      const rightLabel = new Map(c.right.map((n) => [n.id, n.label]));
      const toText = (conns: { leftId: string; rightId: string }[]) =>
        conns
          .map((cn) => `${leftLabel.get(cn.leftId) ?? cn.leftId} → ${rightLabel.get(cn.rightId) ?? cn.rightId}`)
          .join("; ");
      return {
        valid: true,
        correct,
        score: correct ? 100 : 0,
        userAnswer: toText(result.connections) || "(no connections)",
        correctAnswer: toText(c.solution),
      };
    }
    case "banana-split-race": {
      const c = content as BananaSplitRace;
      const result = BananaSplitRaceResultSchema.parse(rawResult);
      let bananas = 0;
      let correctCount = 0;
      const correctByQuestion = new Map(c.questions.map((q) => [q.id, q.correctChoiceId]));
      const answeredIds = Object.keys(result.answers);
      for (const qid of answeredIds) {
        const correctId = correctByQuestion.get(qid);
        if (!correctId) continue;
        if (result.answers[qid] === correctId) {
          bananas += c.bananasPerCorrect;
          correctCount += 1;
        } else {
          bananas -= c.bananasPerWrong;
        }
      }
      const reachedFinish = bananas >= c.finishLine;
      const totalQuestions = c.questions.length;
      const correctRatio = totalQuestions > 0 ? correctCount / totalQuestions : 0;
      // Score = base on reach + accuracy, with a small time bonus.
      const base = reachedFinish ? 70 : Math.round(correctRatio * 70);
      const parMs = totalQuestions * 6_000;
      const timeBonus = result.timeMs > 0 && result.timeMs < parMs
        ? Math.round(((parMs - result.timeMs) / 1000) * 3)
        : 0;
      const score = Math.max(0, Math.min(100, base + timeBonus));
      const choiceText = new Map<string, string>();
      for (const q of c.questions) {
        for (const ch of q.choices) choiceText.set(ch.id, ch.text);
      }
      const userAnswer = `${correctCount}/${totalQuestions} correct, ${bananas} bananas`;
      const correctAnswer = `${c.finishLine} bananas to finish the race`;
      void choiceText; // reserved for future per-question text
      return {
        valid: true,
        correct: reachedFinish,
        score,
        userAnswer,
        correctAnswer,
      };
    }
    case "lane-racer": {
      const c = content as LaneRacer;
      const result = LaneRacerResultSchema.parse(rawResult);
      const correctBySegment = new Map(c.segments.map((s) => [s.id, s.correctLaneId]));
      const totalSegments = c.segments.length;
      let correctCount = 0;
      const reachedSegments: string[] = [];
      for (const [segmentId, laneId] of Object.entries(result.choices)) {
        if (!correctBySegment.has(segmentId)) continue;
        reachedSegments.push(segmentId);
        if (correctBySegment.get(segmentId) === laneId) correctCount += 1;
      }
      const reachedAll = reachedSegments.length === totalSegments;
      const correct = reachedAll && correctCount === totalSegments;
      const correctRatio = totalSegments > 0 ? correctCount / totalSegments : 0;
      const score = Math.max(0, Math.min(100, Math.round(correctRatio * 100)));
      return {
        valid: true,
        correct,
        score,
        userAnswer: `${correctCount}/${totalSegments} correct lane picks`,
        correctAnswer: `Pick the right lane at all ${totalSegments} junctions`,
      };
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
