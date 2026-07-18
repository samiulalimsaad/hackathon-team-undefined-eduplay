import type { Engine } from "@eduplay/schemas";
import type { PromptBuilder } from "./types.js";
import { buildLayoutMatchPrompt } from "./layoutMatch.js";
import { buildCodeAssemblerPrompt } from "./codeAssembler.js";
import { buildBugHunterPrompt } from "./bugHunter.js";
import { buildMemoryMatchPrompt } from "./memoryMatch.js";
import { buildMatchConnectPrompt } from "./matchConnect.js";
import { buildSequenceBuilderPrompt } from "./sequenceBuilder.js";
import { buildSortCategorizePrompt } from "./sortCategorize.js";
import { buildSequenceSortPrompt } from "./sequenceSort.js";
import { buildSwapPairsPrompt } from "./swapPairs.js";
import { buildFillTheBlankPrompt } from "./fillTheBlank.js";
import { buildJigsawAssemblyPrompt } from "./jigsawAssembly.js";
import { buildPathConnectPrompt } from "./pathConnect.js";
import { buildTreasureHuntPrompt } from "./treasureHunt.js";
import { buildMazeExplorerPrompt } from "./mazeExplorer.js";
import { buildHiddenObjectChallengePrompt } from "./hiddenObjectChallenge.js";
import { buildPitStopOrderPrompt } from "./pitStopOrder.js";
import { buildCircuitWirePrompt } from "./circuitWire.js";
import { buildBananaSplitRacePrompt } from "./bananaSplitRace.js";
import { buildLaneRacerPrompt } from "./laneRacer.js";

/**
 * Prompt-builder registry — parallels ENGINE_SCHEMAS. This is the backbone of
 * the personalization system: to add a game engine you add (1) a content schema
 * in @eduplay/schemas, (2) a React component + EngineRenderer case, (3) a
 * prompt builder here. Nothing else in the generation pipeline changes.
 */
export const PROMPT_BUILDERS: Record<Engine, PromptBuilder> = {
  "layout-match": buildLayoutMatchPrompt,
  "code-assembler": buildCodeAssemblerPrompt,
  "bug-hunter": buildBugHunterPrompt,
  "memory-match": buildMemoryMatchPrompt,
  "match-connect": buildMatchConnectPrompt,
  "sequence-builder": buildSequenceBuilderPrompt,
  "sort-categorize": buildSortCategorizePrompt,
  "sequence-sort": buildSequenceSortPrompt,
  "swap-pairs": buildSwapPairsPrompt,
  "fill-the-blank": buildFillTheBlankPrompt,
  "jigsaw-assembly": buildJigsawAssemblyPrompt,
  "path-connect": buildPathConnectPrompt,
  "treasure-hunt": buildTreasureHuntPrompt,
  "maze-explorer": buildMazeExplorerPrompt,
  "hidden-object-challenge": buildHiddenObjectChallengePrompt,
  "pit-stop-order": buildPitStopOrderPrompt,
  "circuit-wire": buildCircuitWirePrompt,
  "banana-split-race": buildBananaSplitRacePrompt,
  "lane-racer": buildLaneRacerPrompt,
};

export type { PromptBuilder, PromptContext } from "./types.js";
