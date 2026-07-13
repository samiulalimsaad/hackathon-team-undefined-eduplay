# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All commands run from repo root; Turborepo fans them out to both apps.

- `pnpm install` — install (pnpm@9, Node >=18)
- `pnpm dev` — run frontend + backend together
- `pnpm dev --filter=frontend` / `--filter=backend` — run one app
- `pnpm build` — build all (`turbo run build`)
- `pnpm lint` — lint all (frontend: eslint; backend: `tsc --noEmit`)
- `pnpm check-types` — typecheck all
- `pnpm format` — prettier write on `**/*.{ts,tsx,md}`

Per-app scripts live in `apps/<app>/package.json`. Backend: `pnpm --filter backend start` runs the built `dist/index.js`.

## Architecture

pnpm-workspace monorepo (`apps/*`) orchestrated by Turborepo (`turbo.json`). Two apps, no shared packages yet.

- **apps/frontend** — React 19 + Vite 8 + Tailwind 3, TypeScript. Entry `src/main.tsx` → `src/App.tsx`. Dev server http://localhost:5173. Currently a scaffold (counter demo) to be replaced with game screens/lessons.
- **apps/backend** — Express 5, ESM TypeScript run via `tsx watch`. Entry `src/index.ts`. Serves http://localhost:5000, currently only `GET /health`. Port from `PORT` env (default 5000), CORS + JSON middleware enabled.

Turbo task graph: `build` depends on upstream `^build` and outputs `dist/**`; `dev` is persistent + uncached.

## Product context

Product = "Learn with Game" (EduPlay): gamified micro-learning where users play a game per topic, then get a learn-card + quiz, earning XP/badges/leaderboard rank. Core model: **fixed game templates + AI-generated JSON content** conforming to per-game schemas. First domain: web development (HTML/CSS/JS). Full PRD in `PRD.md` (written in Bengali).
