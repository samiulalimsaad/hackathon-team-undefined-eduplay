import type { Engine } from '@eduplay/schemas'
import { parseContent } from '../../lib/validateContent'
import { LayoutMatch } from './LayoutMatch'
import { CodeAssembler } from './CodeAssembler'
import { BugHunter } from './BugHunter'

interface EngineRendererProps {
  engine: Engine
  /** Raw contentJson from the API — validated here before rendering. */
  contentJson: unknown
  onComplete: (result: unknown) => void
}

/**
 * Validates raw content against the engine's schema, then renders the matching
 * engine template. Throws (ZodError) if content is malformed — wrap upstream.
 */
export function EngineRenderer({
  engine,
  contentJson,
  onComplete,
}: EngineRendererProps) {
  switch (engine) {
    case 'layout-match':
      return (
        <LayoutMatch
          content={parseContent('layout-match', contentJson)}
          onComplete={onComplete}
        />
      )
    case 'code-assembler':
      return (
        <CodeAssembler
          content={parseContent('code-assembler', contentJson)}
          onComplete={onComplete}
        />
      )
    case 'bug-hunter':
      return (
        <BugHunter
          content={parseContent('bug-hunter', contentJson)}
          onComplete={onComplete}
        />
      )
  }
}

export default EngineRenderer
