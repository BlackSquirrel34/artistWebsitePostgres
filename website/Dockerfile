# syntax=docker/dockerfile:1.7

# Dockerfile
# https://www.reddit.com/r/PayloadCMS/comments/1iyiqya/here_is_a_functioning_dockerfile_for_all_those/

FROM node:23-alpine AS base
# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
# Install latest corepack to fix signature issues
RUN npm install -g corepack@latest && corepack enable
# Install dependencies based on the preferred package manager
COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* .npmrc* ./
COPY . .
RUN \
  if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then pnpm i --frozen-lockfile; \
  else echo "Lockfile not found." && exit 1; \
  fi
# Rebuild the source code only when needed
FROM base AS builder

ARG S3_PUBLIC_URL
ARG S3_BUCKET_NAME

WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Install pnpm globally for Payload operations
RUN npm install -g pnpm --unsafe-perm
# Run database migrations non-interactively
# Use the --yes or -y flag to automatically confirm prompts
# RUN pnpm payload migrate:status || echo "No pending migrations found."
# RUN pnpm payload migrate --yes || echo "No migrations to apply."

# Build the application
RUN --mount=type=secret,id=payload_secret \
    --mount=type=secret,id=database_uri \
    export PAYLOAD_SECRET="$(cat /run/secrets/payload_secret)" && \
    export DATABASE_URI="$(cat /run/secrets/database_uri)" && \
    if [ -f yarn.lock ]; then yarn run build; \
    elif [ -f package-lock.json ]; then npm run build; \
    elif [ -f pnpm-lock.yaml ]; then pnpm generate:importmap && pnpm run build; \
    else echo "Lockfile not found." && exit 1; \
    fi


# Run postbuild script
RUN pnpm run postbuild || echo "Postbuild script failed."
# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
# RUN mkdir -p public
# COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next
# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
ENV PORT=3000
# server.js is created by next build from the standalone output

CMD ["node", "server.js"]