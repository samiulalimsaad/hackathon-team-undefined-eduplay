# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All commands run from repo root; Turborepo fans them out to all packages/apps.

- `pnpm install` — install (pnpm@9, Node >=18)
- `pnpm dev` — run frontend + backend together
- `pnpm dev --filter=frontend` / `--filter=backend` — run one app
- `pnpm build` — build all (`turbo run build`; `packages/schemas` builds first since both apps depend on its `dist`)
- `pnpm lint` — lint all (frontend: eslint; backend: `tsc --noEmit`, i.e. no ESLint on backend)
- `pnpm check-types` — typecheck all
- `pnpm format` — prettier write on `**/*.{ts,tsx,md}`

No test runner is configured anywhere in the repo (no vitest/jest, no `*.test.*` files).

Backend-only seed scripts (`apps/backend`, run via `pnpm --filter backend <script>`):

- `db:seed` — AI-generated seed content (`scripts/generate-content.ts`)
- `db:seed:fixtures` — hardcoded, no-AI content (`scripts/seed-fixtures.ts`)
- `db:seed:topics` / `db:seed:game-shells` — topic tree / game-shell metadata

**After editing `packages/schemas`**, rebuild it (`pnpm --filter @eduplay/schemas build`) — both apps consume its compiled `dist`, not the source directly.

## Architecture

pnpm workspace monorepo (`apps/*`, `packages/*`) orchestrated by Turborepo (`turbo.json`).

- **apps/frontend** — React 19 + Vite 8 + Tailwind 3 (not v4), TypeScript. Routing via `@tanstack/react-router` (file-based routes in `src/routes/`, generated `routeTree.gen.ts`). State: Zustand (`src/store/`). Data fetching: SWR hooks (`src/hooks/use*.ts`) over `src/api/client.ts`. Drag/drop via `@dnd-kit`. Dev server `http://localhost:5173`.
- **apps/backend** — Express 5, ESM TypeScript run via `tsx watch`. Entry `src/server.ts`. MongoDB via Mongoose (+ native driver for better-auth's adapter — version pinned via a root `pnpm-workspace.yaml` override to avoid a dual-package type conflict). Auth: better-auth (email/password only, no OAuth). Multi-provider AI (Anthropic/OpenAI/Gemini/OpenAI-compatible/OpenRouter) for game content generation. Default port **5000** (`src/lib/env.ts`, typed via `@t3-oss/env-core`); serves `http://localhost:5000/health`. Optional Redis for leaderboard acceleration (falls back to Mongo).
- **packages/schemas** (`@eduplay/schemas`) — the shared contract package (Zod). One schema file per game engine plus the engine registry (`engine.ts`) and universal content envelope (`envelope.ts`). Consumed by both apps: backend validates before insert/serve and re-validates on score; frontend validates before render.

**Read `ARCHITECTURE.md` before making structural changes** — it is the authoritative, current design doc (system layers, DB collections, the envelope schema, rendering flow, and the exact "6-seam" checklist for adding a new game engine: schema file → registry entry → scoring case → AI prompt builder → React component → `EngineRenderer` case). Don't duplicate that detail here; this file only orients you to where things live.

`PRD.md` (Bengali) is the original hackathon product spec — useful for product intent, but is behind the current implementation in places (e.g. it treats AI content generation as offline/seed-only; the code now also generates content at runtime via `POST /api/play/start`). Prefer `ARCHITECTURE.md` and the code over `PRD.md` when they disagree.

## Environment / gotchas

- `apps/backend/.env.example` has a stray inconsistency: `PORT=5000` but `BETTER_AUTH_URL=http://localhost:5050` on the next line. The real default is 5000 for both — fix the `.env.example` line (not the code) if you touch it, don't propagate 5050 elsewhere.
- Express 5 (path-to-regexp v8) requires the *named* wildcard for the better-auth catch-all route: `app.all("/api/auth/*splat", ...)` — a bare `*` throws at startup.
- The better-auth handler is mounted **before** `express.json()` in `server.ts` — keep that ordering if you touch middleware setup.
- AI is optional at boot: `isAiConfigured()` gates `/api/play/start`, which 503s if no provider key is set.
