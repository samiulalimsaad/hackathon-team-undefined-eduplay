# -----------------------------------------------------------------------------
# Base — shared by all stages. Enables corepack-managed pnpm.
# -----------------------------------------------------------------------------
FROM node:24-alpine AS base
ENV PNPM_HOME=/pnpm \
    PATH=/pnpm:$PATH \
    CI=1
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate
WORKDIR /app

# -----------------------------------------------------------------------------
# Workspace manifest layer — copied separately so dep installs are cached
# across source changes.
# -----------------------------------------------------------------------------
FROM base AS manifests
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/frontend/package.json apps/frontend/package.json
COPY apps/backend/package.json  apps/backend/package.json
COPY packages/schemas/package.json packages/schemas/package.json

# -----------------------------------------------------------------------------
# Full install (dev deps included) — used to build.
# -----------------------------------------------------------------------------
FROM manifests AS deps
RUN pnpm install --frozen-lockfile

# -----------------------------------------------------------------------------
# Build all workspaces in topological order (schemas → backend + frontend).
# -----------------------------------------------------------------------------
FROM deps AS build
COPY . .
ENV NODE_ENV=production
RUN pnpm build

# -----------------------------------------------------------------------------
# Production-only deps — pruned install for the runtime image.
# -----------------------------------------------------------------------------
FROM manifests AS prod-deps
RUN pnpm install --frozen-lockfile --prod

# -----------------------------------------------------------------------------
# Runtime image.
# -----------------------------------------------------------------------------
FROM base AS runner
ENV NODE_ENV=production

# Production node_modules (preserve pnpm symlink layout via the virtual store).
COPY --from=prod-deps /app/node_modules       node_modules
COPY --from=prod-deps /app/apps               apps
COPY --from=prod-deps /app/packages           packages

# Built artifacts.
COPY --from=build /app/apps/backend/dist      apps/backend/dist
COPY --from=build /app/apps/frontend/dist     apps/frontend/dist
COPY --from=build /app/packages/schemas/dist  packages/schemas/dist

# Workspace manifests (needed for `workspace:*` resolution).
COPY package.json pnpm-workspace.yaml ./

WORKDIR /app/apps/backend

# Express backend. Default 5000 (see apps/backend/src/lib/env.ts).
EXPOSE 5000
CMD ["node", "dist/server.js"]