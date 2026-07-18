import { useState } from 'react'
import type { CSSProperties } from 'react'
import { motion } from 'framer-motion'
import type {
  LayoutMatch as LayoutMatchContent,
  LayoutMatchResult,
  LayoutStyle,
  LayoutBox,
} from '@eduplay/schemas'
import { GameShell, type GameProps } from './GameShell'
import { GameHeader } from './shared'

/**
 * Layout Match — CSS Flexbox engine (REAL). The player sets the flex props
 * offered in `allowedProps` on a container of `boxes`, trying to reproduce the
 * `target` layout. On submit we emit the chosen style; the server compares it
 * to `solution`. This component does NOT compute a score.
 */

const FLEX_KEYS: (keyof LayoutStyle)[] = [
  'flexDirection',
  'justifyContent',
  'alignItems',
  'flexWrap',
  'gap',
]

/** LayoutStyle keys are already valid camelCase CSS props → CSSProperties. */
function toCss(style: LayoutStyle): CSSProperties {
  const css: CSSProperties = { display: 'flex' }
  for (const key of FLEX_KEYS) {
    const value = style[key]
    if (value !== undefined) {
      ;(css as Record<string, string>)[key] = value
    }
  }
  return css
}

function Boxes({ boxes }: { boxes: LayoutBox[] }) {
  return (
    <>
      {boxes.map((box) => (
        <motion.div
          key={box.id}
          layout
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          className="flex h-12 w-12 items-center justify-center rounded-md text-xs font-semibold text-primary-foreground shadow-glow-sm"
          style={{ backgroundColor: box.color ?? '#4a9e3a' }}
        >
          {box.label ?? box.id}
        </motion.div>
      ))}
    </>
  )
}

export function LayoutMatch({
  content,
  onComplete,
}: GameProps<LayoutMatchContent>) {
  const [chosen, setChosen] = useState<LayoutStyle>({})

  const setProp = (prop: keyof LayoutStyle, value: string) =>
    setChosen((prev) => ({ ...prev, [prop]: value }))

  const handleSubmit = () => {
    const result: LayoutMatchResult = { chosen }
    onComplete(result)
  }

  const handleReset = () => {
    setChosen({})
  }

  const filledCount = content.allowedProps.filter(
    (ap) => chosen[ap.prop] !== undefined,
  ).length
  const progress = content.allowedProps.length
    ? filledCount / content.allowedProps.length
    : 0

  return (
<GameShell
  title={content.prompt ?? 'Match the layout'}
  onSubmit={handleSubmit}
  canSubmit={filledCount === content.allowedProps.length}
  onReset={handleReset}
  engine="layout-match"
>
      <GameHeader
        progress={progress}
        stats={[{ label: 'set', value: `${filledCount}/${content.allowedProps.length}` }]}
      />

      <div className="grid gap-6 md:grid-cols-2">
        {/* Target preview */}
        <div>
          <p className="mb-2 text-xs uppercase tracking-wide text-neon-cyan">
            Target
          </p>
          <div
            className="min-h-32 rounded-lg border border-wood-border/50 bg-black/20 p-3"
            style={toCss(content.target.style)}
          >
            <Boxes boxes={content.boxes} />
          </div>
        </div>

        {/* Player's live container */}
        <div>
          <p className="mb-2 text-xs uppercase tracking-wide text-neon-violet">
            Your layout
          </p>
          <div
            className="min-h-32 rounded-lg border border-primary/60 bg-black/20 p-3 shadow-glow-sm"
            style={toCss(chosen)}
          >
            <Boxes boxes={content.boxes} />
          </div>
        </div>
      </div>

      {/* Controls: one select per allowed prop */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {content.allowedProps.map((ap) => (
          <label key={ap.prop} className="flex flex-col gap-1 text-sm">
            <span className="font-mono text-xs text-cream/85">{ap.prop}</span>
            <select
              className="rounded-md border border-wood-border/50 bg-black/20 px-3 py-2 text-cream transition-colors focus:border-neon-cyan focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-cyan"
              value={chosen[ap.prop] ?? ''}
              onChange={(e) => setProp(ap.prop, e.target.value)}
            >
              <option value="" disabled>
                choose…
              </option>
              {ap.values.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </GameShell>
  )
}

export default LayoutMatch
