import { useState } from 'react'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="min-h-full bg-slate-950 text-slate-100">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-10">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            EduPlay
          </h1>
          <p className="max-w-2xl text-slate-300">
            Learning through games. Frontend: React + Vite + Tailwind. Backend:
            Express + TypeScript.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-medium">Counter (example state)</h2>
              <p className="text-sm text-slate-400">
                Replace this with game screens and lessons.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-400 active:bg-indigo-600"
                onClick={() => setCount((c) => c + 1)}
              >
                Increment
              </button>
              <span className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2 text-sm text-slate-200">
                {count}
              </span>
            </div>
          </div>
        </section>

        <footer className="text-sm text-slate-400">
          Edit <span className="font-mono">apps/frontend/src/App.tsx</span>
        </footer>
      </div>
    </div>
  )
}

export default App
