# Public website image: static export served by unprivileged nginx.
# Build context: repository root (monorepo).

FROM node:22.23.5-alpine AS build
# IPv4 first + retries: Docker build networks often lack IPv6 / drop long downloads.
ENV NODE_OPTIONS=--dns-result-order=ipv4first \
    npm_config_fetch_retries=5 npm_config_fetch_retry_mintimeout=2000 npm_config_network_concurrency=8
RUN npm install -g pnpm@10.30.3
WORKDIR /repo
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store pnpm fetch
COPY . .
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --offline --frozen-lockfile --filter "@revion/web..."
ARG NEXT_PUBLIC_BASE_PATH=""
ARG NEXT_PUBLIC_API_URL=""
ARG NEXT_PUBLIC_UPLOAD_ORIGINS="http://localhost:9000"
ARG NEXT_PUBLIC_SITE_URL="http://localhost:3000"
ENV NEXT_TELEMETRY_DISABLED=1 \
    NEXT_PUBLIC_BASE_PATH=$NEXT_PUBLIC_BASE_PATH \
    NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_UPLOAD_ORIGINS=$NEXT_PUBLIC_UPLOAD_ORIGINS \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
RUN pnpm --filter @revion/web build

FROM nginxinc/nginx-unprivileged:1.27-alpine AS runner
COPY apps/web/nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/web/out /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s CMD wget -qO- http://127.0.0.1:8080/tr/ >/dev/null || exit 1
