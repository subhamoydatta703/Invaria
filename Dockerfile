# Production Dockerfile for Render / Railway / Fly.io / VPS
# Includes Node 22 (Next.js + TS runner), Bun, OpenJDK (Java runner), and Python 3
FROM node:22-bookworm-slim AS base

ENV DEBIAN_FRONTEND=noninteractive
ENV BUN_INSTALL="/root/.bun"
ENV PATH="${BUN_INSTALL}/bin:${PATH}"

# Install OpenJDK (javac/java), Python 3, and Bun
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    unzip \
    default-jdk-headless \
    python3 \
  && ln -sf /usr/bin/python3 /usr/local/bin/python \
  && curl -fsSL https://bun.sh/install | bash \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install dependencies first for optimal Docker layer caching
COPY package.json bun.lock prisma.config.ts ./
COPY prisma ./prisma

RUN bun install --frozen-lockfile

# Copy application source
COPY . .

# Generate Prisma 7 client & build Next.js production bundle
# (Dummy local SQLite URL is only used at build time; runtime uses Render env vars)
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN DATABASE_URL="file:./data/build.db" bun run build

# Cap Node.js heap so Next.js + Java (javac/java) fit comfortably inside 512 MB
# (set after `bun run build` so the build step still has full memory)
ENV NODE_OPTIONS="--max-old-space-size=192"

EXPOSE 3000

# Render injects $PORT automatically; bind to 0.0.0.0
CMD ["sh", "-c", "./node_modules/.bin/next start -H 0.0.0.0 -p ${PORT:-3000}"]
