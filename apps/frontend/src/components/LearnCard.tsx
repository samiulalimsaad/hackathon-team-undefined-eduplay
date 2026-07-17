import ReactMarkdown from 'react-markdown'
import type { Components } from 'react-markdown'
import { GlassPanel } from './ui-game'

interface LearnCardProps {
  markdown: string | null
}

/** Wood-panel-legible markdown renderers. */
const components: Components = {
  h1: ({ children }) => (
    <h1 className="mb-3 mt-1 text-2xl font-bold text-cream">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="mb-2 mt-5 text-xl font-semibold text-cream">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-2 mt-4 text-lg font-semibold text-cream">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="my-3 leading-relaxed text-cream/80">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="my-3 list-disc space-y-1 pl-6 text-cream/80">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-3 list-decimal space-y-1 pl-6 text-cream/80">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-neon-cyan underline decoration-neon-cyan/40 underline-offset-2 hover:text-neon-cyan"
    >
      {children}
    </a>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-cream">{children}</strong>
  ),
  em: ({ children }) => <em className="italic text-cream">{children}</em>,
  blockquote: ({ children }) => (
    <blockquote className="my-3 border-l-2 border-neon-cyan/60 pl-4 italic text-cream/80">
      {children}
    </blockquote>
  ),
  code: ({ className, children }) => {
    const isBlock = /language-/.test(className ?? '')
    if (isBlock) {
      return (
        <code className="block whitespace-pre-wrap break-words font-mono text-sm text-neon-violet">
          {children}
        </code>
      )
    }
    return (
      <code className="rounded bg-black/25 px-1.5 py-0.5 font-mono text-[0.85em] text-neon-violet">
        {children}
      </code>
    )
  },
  pre: ({ children }) => (
    <pre className="my-3 overflow-x-auto rounded-xl border border-wood-border/50 bg-black/20 p-4">
      {children}
    </pre>
  ),
}

/** "What you just learned" card, rendered from server-supplied markdown. */
export function LearnCard({ markdown }: LearnCardProps) {
  return (
    <GlassPanel className="p-6 sm:p-8">
      <p className="mb-4 text-xs font-medium uppercase tracking-wide text-gold">
        What you just learned
      </p>
      {markdown ? (
        <ReactMarkdown components={components}>{markdown}</ReactMarkdown>
      ) : (
        <p className="text-sm text-cream/80">
          No learn card for this one — you nailed it!
        </p>
      )}
    </GlassPanel>
  )
}

export default LearnCard
