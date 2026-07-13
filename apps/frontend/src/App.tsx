import type { GameContent } from '@eduplay/schemas'
import { EngineRenderer } from './components/games'

// dev-only fake — a minimal valid { engine, content } envelope so we can mount
// an engine without the backend. Replace with real API data in the play-flow session.
const FAKE_GAME: GameContent = {
  engine: 'layout-match',
  content: {
    prompt: 'Center the boxes horizontally and vertically.',
    boxes: [
      { id: 'a', label: 'A', color: '#6366f1' },
      { id: 'b', label: 'B', color: '#8b5cf6' },
      { id: 'c', label: 'C', color: '#ec4899' },
    ],
    target: {
      style: { justifyContent: 'center', alignItems: 'center' },
    },
    allowedProps: [
      { prop: 'justifyContent', values: ['flex-start', 'center', 'flex-end', 'space-between'] },
      { prop: 'alignItems', values: ['flex-start', 'center', 'flex-end', 'stretch'] },
    ],
    solution: { justifyContent: 'center', alignItems: 'center' },
  },
}

// dev-only fake leaderboard rows.
const FAKE_LEADERBOARD = [
  { userId: 'ada', score: 320 },
  { userId: 'linus', score: 280 },
  { userId: 'grace', score: 210 },
]

function App() {
  return (
    <div className="min-h-full bg-slate-950 text-slate-100">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-10">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            EduPlay
          </h1>
          <p className="max-w-2xl text-slate-300">
            Learn through games. Dev harness — engines mounted with fake content.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-sm font-medium uppercase tracking-wide text-slate-400">
            Engine preview
          </h2>
          <EngineRenderer
            engine={FAKE_GAME.engine}
            contentJson={FAKE_GAME.content}
            onComplete={(result) => console.log('onComplete →', result)}
          />
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-medium uppercase tracking-wide text-slate-400">
            Leaderboard (placeholder)
          </h2>
          <ul className="divide-y divide-slate-800 rounded-2xl border border-slate-800 bg-slate-900/40">
            {FAKE_LEADERBOARD.map((row, i) => (
              <li
                key={row.userId}
                className="flex items-center justify-between px-6 py-3"
              >
                <span className="text-slate-200">
                  <span className="mr-3 text-slate-500">#{i + 1}</span>
                  {row.userId}
                </span>
                <span className="font-mono text-indigo-300">{row.score}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

export default App
