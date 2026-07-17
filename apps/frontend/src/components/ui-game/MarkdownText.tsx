import ReactMarkdown from 'react-markdown'
import type { Components } from 'react-markdown'

/** Compact inline markdown renderers for game labels (options, answers, prompts). */
const components: Components = {
  p: ({ children }) => <span>{children}</span>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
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
      <code className="rounded bg-black/25 px-1 py-0.5 font-mono text-[0.85em] text-neon-violet">
        {children}
      </code>
    )
  },
  pre: ({ children }) => (
    <pre className="my-1 overflow-x-auto rounded border border-wood-border/50 bg-black/20 p-2 text-left">
      {children}
    </pre>
  ),
}

/** Renders inline markdown content (bold, italic, code, etc.) for game labels. */
export function MarkdownText({ content }: { content: string }) {
  return <ReactMarkdown components={components}>{content}</ReactMarkdown>
}

export default MarkdownText
