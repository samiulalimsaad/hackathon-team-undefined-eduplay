# Frontend-only image. Builds @eduplay/schemas first (workspace dep) then the
# Vite SPA. Final image is nginx:alpine serving the static build and proxying
# /api/* to the backend container.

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
COPY apps/frontend/package.json apps/frontend/package.json
COPY packages/schemas/package.json packages/schemas/package.json

# -----------------------------------------------------------------------------
# Full install (dev deps for building).
# -----------------------------------------------------------------------------
FROM manifests AS deps
RUN pnpm install --frozen-lockfile

# -----------------------------------------------------------------------------
# Build schemas → frontend (frontend tsc needs schemas types).
# -----------------------------------------------------------------------------
FROM deps AS build
COPY packages/schemas packages/schemas
COPY apps/frontend   apps/frontend
RUN pnpm --filter @eduplay/schemas build \
 && pnpm --filter frontend build

# -----------------------------------------------------------------------------
# Runtime — nginx serves the static SPA + proxies /api to backend.
# -----------------------------------------------------------------------------
FROM nginx:alpine AS runner
COPY apps/frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/frontend/dist /usr/share/nginx/html

EXPOSE 80