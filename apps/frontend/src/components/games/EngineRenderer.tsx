import { type Engine, envelopeContent } from '@eduplay/schemas'
import { parseContent } from '../../lib/validateContent'
import { LayoutMatch } from './LayoutMatch'
import { CodeAssembler } from './CodeAssembler'
import { BugHunter } from './BugHunter'
import { MemoryMatch } from './memory-match'
import { MatchConnect } from './MatchConnect'
import { SequenceBuilder } from './SequenceBuilder'
import { SortCategorize } from './SortCategorize'
import { SequenceSort } from './SequenceSort'
import { SwapPairs } from './SwapPairs'
import { FillTheBlank } from './FillTheBlank'
import { JigsawAssembly } from './JigsawAssembly'
import { PathConnect } from './PathConnect'
import { TreasureHunt } from './TreasureHunt'
import { MazeExplorer } from './MazeExplorer'
import { HiddenObjectChallenge } from './HiddenObjectChallenge'
import { PitStopOrder } from './PitStopOrder'
import { CircuitWire } from './CircuitWire'
import { BananaSplitRace } from './BananaSplitRace'
import { LaneRacer } from './LaneRacer'

interface EngineRendererProps {
  engine: Engine
  /**
   * Raw payload from the API — either a universal envelope or a bare content
   * object. Unwrapped + validated here before rendering.
   */
  contentJson: unknown
  onComplete: (result: unknown) => void
}

/**
 * The component registry's render half: unwrap the envelope, validate the inner
 * content against the engine's schema, then render the matching engine template.
 * Throws (ZodError) if content is malformed — wrap upstream. Adding an engine =
 * one case here + one entry in @eduplay/schemas ENGINE_SCHEMAS.
 */
export function EngineRenderer({
  engine,
  contentJson,
  onComplete,
}: EngineRendererProps) {
  // Migration-safe: accept enveloped OR bare content.
  const raw = envelopeContent(contentJson)

  switch (engine) {
    case 'layout-match':
      return (
        <LayoutMatch
          content={parseContent('layout-match', raw)}
          onComplete={onComplete}
        />
      )
    case 'code-assembler':
      return (
        <CodeAssembler
          content={parseContent('code-assembler', raw)}
          onComplete={onComplete}
        />
      )
    case 'bug-hunter':
      return (
        <BugHunter
          content={parseContent('bug-hunter', raw)}
          onComplete={onComplete}
        />
      )
    case 'memory-match':
      return (
        <MemoryMatch
          content={parseContent('memory-match', raw)}
          onComplete={onComplete}
        />
      )
    case 'match-connect':
      return (
        <MatchConnect
          content={parseContent('match-connect', raw)}
          onComplete={onComplete}
        />
      )
    case 'sequence-builder':
      return (
        <SequenceBuilder
          content={parseContent('sequence-builder', raw)}
          onComplete={onComplete}
        />
      )
    case 'sort-categorize':
      return (
        <SortCategorize
          content={parseContent('sort-categorize', raw)}
          onComplete={onComplete}
        />
      )
    case 'sequence-sort':
      return (
        <SequenceSort
          content={parseContent('sequence-sort', raw)}
          onComplete={onComplete}
        />
      )
    case 'swap-pairs':
      return (
        <SwapPairs
          content={parseContent('swap-pairs', raw)}
          onComplete={onComplete}
        />
      )
    case 'fill-the-blank':
      return (
        <FillTheBlank
          content={parseContent('fill-the-blank', raw)}
          onComplete={onComplete}
        />
      )
    case 'jigsaw-assembly':
      return (
        <JigsawAssembly
          content={parseContent('jigsaw-assembly', raw)}
          onComplete={onComplete}
        />
      )
    case 'path-connect':
      return (
        <PathConnect
          content={parseContent('path-connect', raw)}
          onComplete={onComplete}
        />
      )
    case 'treasure-hunt':
      return (
        <TreasureHunt
          content={parseContent('treasure-hunt', raw)}
          onComplete={onComplete}
        />
      )
    case 'maze-explorer':
      return (
        <MazeExplorer
          content={parseContent('maze-explorer', raw)}
          onComplete={onComplete}
        />
      )
    case 'hidden-object-challenge':
      return (
        <HiddenObjectChallenge
          content={parseContent('hidden-object-challenge', raw)}
          onComplete={onComplete}
        />
      )
    case 'pit-stop-order':
      return (
        <PitStopOrder
          content={parseContent('pit-stop-order', raw)}
          onComplete={onComplete}
        />
      )
    case 'circuit-wire':
      return (
        <CircuitWire
          content={parseContent('circuit-wire', raw)}
          onComplete={onComplete}
        />
      )
    case 'banana-split-race':
      return (
        <BananaSplitRace
          content={parseContent('banana-split-race', raw)}
          onComplete={onComplete}
        />
      )
    case 'lane-racer':
      return (
        <LaneRacer
          content={parseContent('lane-racer', raw)}
          onComplete={onComplete}
        />
      )
  }
}

export default EngineRenderer
