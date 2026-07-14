import ReactMarkdown from 'react-markdown'
import type { Components } from 'react-markdown'

interface LearnCardProps {
  markdown: string | null
}

/** Dark-theme-legible markdown renderers (no typography plugin available). */
const components: Components = {
  h1: ({ children }) => (
    <h1 className="mb-3 mt-1 text-2xl font-bold text-foreground">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="mb-2 mt-5 text-xl font-semibold text-foreground">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-2 mt-4 text-lg font-semibold text-foreground">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="my-3 leading-relaxed text-muted">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="my-3 list-disc space-y-1 pl-6 text-muted">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-3 list-decimal space-y-1 pl-6 text-muted">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-accent underline decoration-accent/40 underline-offset-2 hover:text-accent"
    >
      {children}
    </a>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  em: ({ children }) => <em className="italic text-foreground">{children}</em>,
  blockquote: ({ children }) => (
    <blockquote className="my-3 border-l-2 border-accent/60 pl-4 italic text-muted">
      {children}
    </blockquote>
  ),
  code: ({ className, children }) => {
    const isBlock = /language-/.test(className ?? '')
    if (isBlock) {
      return (
        <code className="block whitespace-pre-wrap break-words font-mono text-sm text-success">
          {children}
        </code>
      )
    }
    return (
      <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.85em] text-success">
        {children}
      </code>
    )
  },
  pre: ({ children }) => (
    <pre className="my-3 overflow-x-auto rounded-xl border border-border bg-background p-4">
      {children}
    </pre>
  ),
}

/** "What you just learned" card, rendered from server-supplied markdown. */
export function LearnCard({ markdown }: LearnCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-surface/40 p-6 sm:p-8">
      <p className="mb-4 text-xs font-medium uppercase tracking-wide text-accent">
        What you just learned
      </p>
      {markdown ? (
        <ReactMarkdown components={components}>{markdown}</ReactMarkdown>
      ) : (
        <p className="text-sm text-muted">
          No learn card for this one — you nailed it. On to the quiz!
        </p>
      )}
    </div>
  )
}

export default LearnCard
