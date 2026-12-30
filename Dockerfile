# Lightweight Production Dockerfile for Invaria Code Execution Worker
# Works on Render ($PORT), Hugging Face Spaces (7860), Koyeb, Cloud Run, Fly.io, or any VPS.
# Boots a standalone Bun HTTP worker (<50ms cold start, ~20 MB idle RAM) — no Next.js build required!
# Includes Node 22 (TypeScript runner), Bun (HTTP worker), OpenJDK (Java runner), g++ (C++20 runner), and Python 3.
FROM node:22-bookworm-slim AS base

ENV DEBIAN_FRONTEND=noninteractive
ENV BUN_INSTALL="/usr/local/bun"
ENV PATH="${BUN_INSTALL}/bin:${PATH}"

# Install OpenJDK (javac/java), g++ (C++20), Python 3, and Bun (accessible to non-root users too)
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    unzip \
    default-jdk-headless \
    g++ \
    python3 \
  && ln -sf /usr/bin/python3 /usr/local/bin/python \
  && curl -fsSL https://bun.sh/install | bash \
  && chmod -R a+rX "${BUN_INSTALL}" \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy ONLY the zero-dependency runner engine (~40 KB total, zero node_modules needed)
COPY tsconfig.json ./
COPY src/types/dsa.ts ./src/types/dsa.ts
COPY src/lib/runner/types.ts ./src/lib/runner/types.ts
COPY src/lib/runner/harnesses.ts ./src/lib/runner/harnesses.ts
COPY src/lib/runner/local.ts ./src/lib/runner/local.ts
COPY scripts/runner-server.ts ./scripts/runner-server.ts

ENV NODE_ENV=production

# Render injects $PORT automatically; default 3000 locally (set PORT=7860 on Hugging Face Spaces)
EXPOSE 3000

CMD ["bun", "run", "scripts/runner-server.ts"]
