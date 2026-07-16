# Backend-only image. Builds @eduplay/schemas first (workspace dep) then the
# Express API. Does NOT serve the SPA — the frontend container handles that.

# -----------------------------------------------------------------------------
# Base — corepack-managed pnpm.
# -----------------------------------------------------------------------------
FROM node:24-alpine AS base
ENV PNPM_HOME=/pnpm \
    PATH=/pnpm:$PATH \
    CI=1
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate
WORKDIR /app

# -----------------------------------------------------------------------------
# Workspace manifests (cached across source changes).
# -----------------------------------------------------------------------------
FROM base AS manifests
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/backend/package.json  apps/backend/package.json
COPY packages/schemas/package.json packages/schemas/package.json

# -----------------------------------------------------------------------------
# Full install (dev deps for building).
# -----------------------------------------------------------------------------
FROM manifests AS deps
RUN pnpm install --frozen-lockfile

# -----------------------------------------------------------------------------
# Build schemas → backend (schemas types are needed by backend tsc).
# -----------------------------------------------------------------------------
FROM deps AS build
COPY packages/schemas packages/schemas
COPY apps/backend apps/backend
RUN pnpm --filter @eduplay/schemas build \
 && pnpm --filter backend build

# -----------------------------------------------------------------------------
# Production-only deps.
# -----------------------------------------------------------------------------
FROM manifests AS prod-deps
RUN pnpm install --frozen-lockfile --prod

# -----------------------------------------------------------------------------
# Runtime.
# -----------------------------------------------------------------------------
FROM base AS runner
ENV NODE_ENV=production

# Production node_modules (preserve pnpm symlink layout via the virtual store).
COPY --from=prod-deps /app/node_modules  node_modules
COPY --from=prod-deps /app/apps          apps
COPY --from=prod-deps /app/packages      packages

# Built artifacts.
COPY --from=build /app/apps/backend/dist     apps/backend/dist
COPY --from=build /app/packages/schemas/dist packages/schemas/dist

# Workspace manifests (needed for `workspace:*` resolution).
COPY package.json pnpm-workspace.yaml ./

WORKDIR /app/apps/backend

EXPOSE 5000
CMD ["node", "dist/server.js"]