### Base Image
FROM node:24.23.0-alpine3.24 AS base
RUN apk add --no-cache libc6-compat tzdata
# Same npm as the packageManager field of the root manifest
RUN npm install --global npm@11.5.2
ENV TZ=America/Caracas

ENV SCOPE=@repo/api
ENV APP_PATH=apps/api

### Builder
FROM base AS builder
# Generate a partial monorepo with only what ${SCOPE} needs
WORKDIR /app
COPY . .
# Runs before any install, so it cannot come from the lockfile: keep it equal to
# the turbo version in the root package.json
RUN npx --yes turbo@2.11.13 prune ${SCOPE} --docker

### Toolchain
FROM base AS toolchain
# argon2 ships a prebuilt musl binary; these are only used if it has to compile
RUN apk add --no-cache git g++ make py3-pip

### Installer
FROM toolchain AS installer
WORKDIR /app

# Install deps
COPY --from=builder /app/out/json/ .
RUN npm ci --no-audit

# Build project
COPY --from=builder /app/out/full/ .
RUN npx turbo build --filter=${SCOPE}

### Production deps
FROM toolchain AS deps
WORKDIR /app
COPY --from=builder /app/out/json/ .
RUN npm ci --no-audit --omit=dev

### Runner
FROM base AS runner

ENV NODE_ENV=production
WORKDIR /app

# User
RUN addgroup --system --gid 1001 avilatek
RUN adduser --system --uid 1001 --ingroup avilatek nestjs

# node_modules/@repo/* are symlinks into packages/, so the workspace layout is kept
COPY --from=deps --chown=nestjs:avilatek /app ./
COPY --from=installer --chown=nestjs:avilatek /app/packages/schemas/dist ./packages/schemas/dist
COPY --from=installer --chown=nestjs:avilatek /app/packages/utils/dist ./packages/utils/dist
COPY --from=installer --chown=nestjs:avilatek /app/${APP_PATH}/dist ./${APP_PATH}/dist
# Migrations: docker compose run --rm api node scripts/migrate.mjs
COPY --from=installer --chown=nestjs:avilatek /app/${APP_PATH}/drizzle ./${APP_PATH}/drizzle
COPY --from=installer --chown=nestjs:avilatek /app/${APP_PATH}/scripts ./${APP_PATH}/scripts

USER nestjs
WORKDIR /app/${APP_PATH}

ENV PORT=8080
EXPOSE 8080
# start:prod preloads tsconfig-paths, a devDependency that is not in this image;
# the build defines no path aliases, so the entry point runs without it
CMD ["node", "dist/main.js"]
