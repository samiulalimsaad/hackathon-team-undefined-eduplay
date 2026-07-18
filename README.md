# EduPlay

Learning through games.

## Stack

- Frontend: React + Vite + Tailwind (TypeScript) in `apps/frontend`
- Backend: Express (TypeScript) in `apps/backend`
- Monorepo: pnpm workspaces + Turborepo

## Setup

```sh
pnpm install
```

## Develop

Run both frontend and backend:

```sh
pnpm dev
```

Run a single app:

```sh
pnpm dev --filter=frontend
pnpm dev --filter=backend
```

## Ports

- Frontend: <http://localhost:5173>
- Backend: <http://localhost:5050/health>
