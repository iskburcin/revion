# Admin panel + API image (Payload CMS on Next.js standalone output).
# Build context: repository root (monorepo).

FROM node:22.23.5-alpine AS base
# IPv4 first + retries: Docker build networks often lack IPv6 / drop long downloads.
ENV NODE_OPTIONS=--dns-result-order=ipv4first \
    npm_config_fetch_retries=5 npm_config_fetch_retry_mintimeout=2000 npm_config_network_concurrency=8
RUN apk add --no-cache libc6-compat && npm install -g pnpm@10.30.3
WORKDIR /repo

FROM base AS build
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store pnpm fetch
COPY . .
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --offline --frozen-lockfile --filter "@zarf/cms..."
# Build-time placeholders only (this stage is discarded); real secrets come from the runtime env.
ENV NEXT_TELEMETRY_DISABLED=1 \
    TRUSTED_PROXY_HOPS=0 \
    PAYLOAD_SECRET=build-time-placeholder-secret-not-used-at-runtime \
    DATABASE_URL=postgres://build:build@localhost:5432/build \
    S3_ACCESS_KEY=build S3_SECRET_KEY=build-placeholder \
    LEAD_ENCRYPTION_KEY=0000000000000000000000000000000000000000000000000000000000000000 \
    LEAD_HMAC_KEY=0000000000000000000000000000000000000000000000000000000000000000
RUN pnpm --filter @zarf/cms build

FROM node:22.23.5-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3001 HOSTNAME=0.0.0.0 NODE_OPTIONS=--dns-result-order=ipv4first
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /repo/apps/cms/.next/standalone ./
COPY --from=build --chown=app:app /repo/apps/cms/.next/static ./apps/cms/.next/static
USER app
EXPOSE 3001
HEALTHCHECK --interval=10s --timeout=5s --start-period=60s CMD wget -qO- http://127.0.0.1:3001/api/health || exit 1
CMD ["node", "apps/cms/server.js"]
