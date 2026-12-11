### Base Image
FROM node:24.23.0-alpine3.24 AS base
RUN apk add --no-cache libc6-compat tzdata
# Same npm as the packageManager field of the root manifest
RUN npm install --global npm@11.5.2
ENV TZ=America/Caracas

ENV SCOPE=@repo/client
ENV APP_PATH=apps/client

### Builder
FROM base AS builder
# Generate a partial monorepo with only what ${SCOPE} needs
WORKDIR /app
COPY . .
# Runs before any install, so it cannot come from the lockfile: keep it equal to
# the turbo version in the root package.json
RUN npx --yes turbo@2.11.13 prune ${SCOPE} --docker


### Installer
FROM base AS installer
RUN apk add --no-cache git g++ make py3-pip
WORKDIR /app

# Install deps
COPY --from=builder /app/out/json/ .
RUN npm ci --no-audit

# Build args stay in this stage so they do not reach the final image
ARG TURBO_TEAM
ARG TURBO_TOKEN
ENV TURBO_TEAM=$TURBO_TEAM
ENV TURBO_TOKEN=$TURBO_TOKEN
# NEXT_PUBLIC_* values are inlined at build time; .env.local is not in the build context
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

# Build project
COPY --from=builder /app/out/full/ .
RUN npx turbo build --filter=${SCOPE}

### Runner
FROM base AS runner

ENV NODE_ENV=production
WORKDIR /app

# User
RUN addgroup --system --gid 1001 avilatek
RUN adduser --system --uid 1001 --ingroup avilatek nextjs
USER nextjs
# Copy dist
COPY --from=installer --chown=nextjs:avilatek /app/${APP_PATH}/.next/standalone ./
COPY --from=installer --chown=nextjs:avilatek /app/${APP_PATH}/.next/static ./${APP_PATH}/.next/static
COPY --from=installer --chown=nextjs:avilatek /app/${APP_PATH}/public ./${APP_PATH}/public

ENV PORT=3000
ENV HOSTNAME=0.0.0.0
EXPOSE 3000
CMD ["node", "apps/client/server.js"]
