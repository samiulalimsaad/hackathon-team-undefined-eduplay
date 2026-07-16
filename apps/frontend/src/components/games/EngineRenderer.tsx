import { type Engine, envelopeContent } from '@eduplay/schemas'
import { parseContent } from '../../lib/validateContent'
import { LayoutMatch } from './LayoutMatch'
import { CodeAssembler } from './CodeAssembler'
import { BugHunter } from './BugHunter'
import { MemoryMatch } from './memory-match'
import { MatchConnect } from './MatchConnect'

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
  }
}

export default EngineRenderer
