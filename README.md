<div align="center">

# Invaria

**Pattern-Wise Data Structures & Algorithms Mastery Platform**

*Stop memorizing solutions. Master the invariant through deliberate struggle, progressive hints, Socratic AI deep-dives, and transfer verification.*

[![Next.js 15](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma 7](https://img.shields.io/badge/Prisma_ORM-7-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Bun](https://img.shields.io/badge/Bun-Runtime-000000?logo=bun&logoColor=white)](https://bun.sh/)
[![Clerk Auth](https://img.shields.io/badge/Auth-Clerk-6C47FF?logo=clerk&logoColor=white)](https://clerk.com/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

</div>

---

## Why Invaria?

Most DSA platforms hand you a giant checklist and let you peek at the solution after 5 minutes. **Invaria** is engineered around a disciplined **10-step deliberate practice loop** that actually builds pattern recognition:

1. **Read the problem** with clear examples, explanations, and constraints.
2. **Think on pen & paper** (or use the built-in pre-flight checklist & scratchpad).
3. **Struggle solo for 30–45 minutes** with a per-problem stopwatch & focus target.
4. **Unlock progressive hints** (Tier 1 Nudge → Tier 2 Key Invariant → Tier 3 Step-by-Step) with an early-unlock safeguard.
5. **Retry independently** after each hint.
6. **Code & verify** against visible + hidden test cases in **Java**, **TypeScript**, or **Python**.
7. **Unlock the AI Deep-Dive Tutor** *(gated until you run at least 1 test case — no freeloading!)*.
8. **Understand the invariant** with Intuition, Invariant Proof, Dry-Run Trace, Debug, and Quiz modes.
9. **Interrogate deeply** with multi-turn follow-ups until the pattern clicks completely.
10. **Prove mastery on a Pattern Twin** — any problem solved with hints or AI automatically queues a sibling problem on the exact same pattern to solve **solo**.

---

## Key Features

- **16 Patterns · 189 Progressive Problems** — Weighted by pattern difficulty (`Basic` → `Easy` → `Medium` → `Hard`) with sub-pattern variety tags, multi-example explanations, and instant search & filtering.
- **Multi-Language Code Engine (Java, TypeScript, Python)** — Pluggable `CodeRunner` interface supporting zero-cost `local` execution (`javac`/`java`, `node --experimental-strip-types`, `python`), `remote` execution (Vercel serverless frontend → Render Docker runner), and `judge0` adapters.
- **Practice & Interview Editor Modes** — Monaco Editor with receiver- and type-aware syntax and standard-library snippets for Java, TypeScript, and Python in **Practice Mode** (no algorithm spoilers), plus a one-click **Interview Mode** toggle that disables all suggestions for strict Step 10 verification and timed mock prep.
- **One-Click LeetCode & NeetCode URL Importer** — Paste any `leetcode.com/problems/...` or `neetcode.io/problems/...` link to automatically generate an original problem statement, 3-tier hints, Java/TS/Python starter templates, and executable test cases.
- **Hardened AI Deep-Dive Tutor (Groq + OpenRouter Fallback)** — Automatic provider failover protected by **3-layer security guardrails** (zero-token pre-LLM jailbreak/off-topic/codebase-gen blocker, hardened XML-delimited system prompt, and post-LLM secret scrubber) plus tiered rate limiting.
- **Universal Study Dock & Per-Problem Stopwatch** — Persistent across every page with Stopwatch, customizable Reverse Countdown, Break timer with Web Audio API chimes, and daily session tracking.
- **365-Day Consistency Heatmap & Analytics** — Track daily streaks, Solo vs. Assisted ratio gauge, 7-day momentum wave chart, Pattern Levels bar chart, and your Step 10 Verification Queue.
- **Multi-User Auth & Dark/Light Theme** — Dedicated split-screen authentication landing page with Google OAuth (zero-latency Clerk JWT), per-user Prisma 7 database isolation, and a Figma-inspired Dark/Light theme switcher synced across the app and Monaco Editor.

---

## Curriculum Overview (16 Patterns · 189 Problems)

| # | Pattern | Problems | Progression & Varieties |
| :-: | :--- | :-: | :--- |
| 01 | **Two Pointers** | 12 | Converging ends, fast/slow partition, Dutch Flag, 3Sum, Trapping Rain Water |
| 02 | **Sliding Window** | 12 | Fixed window, at-most-K budget/distinct, frequency signatures, Min Window |
| 03 | **Hash Map & Frequency** | 15 | Membership, complements, bijections, bucket sort, prefix sum + modulo maps |
| 04 | **Stack & Monotonic Stack** | 10 | Brackets, RPN, next greater, collisions, decode string, Histogram |
| 05 | **Binary Search & Search on Answer** | 11 | Lower/upper bound, 2D matrix, rotated arrays, Koko, Ship Capacity |
| 06 | **Linked List & Fast/Slow Pointers** | 10 | In-place reversal, dummy splice, Floyd's cycle, reorder list, duplicate entry |
| 07 | **Trees (DFS & BFS)** | 12 | Post-order DFS, dual-tree mirror, diameter, level-order BFS, BST bounds |
| 08 | **Graphs (DFS, BFS & Topo Sort)** | 10 | Flood fill, connected components, multi-source BFS, Kahn's topological sort |
| 09 | **Dynamic Programming (1D & Unbounded)** | 12 | Linear recurrence, pick-or-skip, coin change I/II, LIS, word break, 0/1 knapsack |
| 10 | **Intervals & Greedy** | 11 | Kadane, jump games, gas station, merge/insert/non-overlapping intervals |
| 11 | **Heaps & Priority Queue** | 12 | Top-K min-heap, cooldown scheduling, lazy regret heap, K-way merge, IPO |
| 12 | **Backtracking & Decision Trees** | 14 | Subsets I/II, combination sum I/II/III, permutations I/II, word search, N-Queens |
| 13 | **2D, String & State-Machine DP** | 16 | Grid paths, maximal square, LCS, palindromes, stock cooldown/fee, Edit Distance, Burst Balloons |
| 14 | **Advanced Graphs (DSU, Shortest Path, MST)** | 14 | Union-Find, 01-matrix, bipartite, Dijkstra, Bellman-Ford K-stops, Prim's MST, Word Ladder |
| 15 | **Tries & Prefix Trees** | 8 | Prefix counts, shortest root replacement, reversed suffix trie, autocomplete, Trie + DP |
| 16 | **Bit Manipulation & Binary Math** | 10 | XOR cancellation, Kernighan's trick, Single Number I/II/III, bitwise range AND |

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 15 (App Router) · React 19 · TypeScript 5 |
| **Styling & Editor** | Tailwind CSS v4 · Monaco Editor · Lucide Icons |
| **Database & ORM** | Prisma ORM v7 · `@prisma/adapter-libsql` (SQLite locally, Turso-ready in production) |
| **Authentication** | Clerk (`@clerk/nextjs`) with local JWT verification (`userId` + `email`) |
| **Code Execution** | Pluggable `CodeRunner` — `local` (`javac`/`java`, `node`, `python`), `remote` (Docker worker), and `judge0` |
| **AI Tutor** | Groq (`openai/gpt-oss-20b`) + OpenRouter `:free` fallback with 3-layer guardrails |
| **Package Manager** | Bun |

---

## Quick Start

### Prerequisites
- [Bun](https://bun.sh/) (`>= 1.1`)
- Node.js (`>= 22.5`, for TypeScript execution via `--experimental-strip-types`)
- Java JDK (`javac` + `java`) & Python 3 (`python`) for local code execution

### 1. Clone & Install
```bash
git clone https://github.com/<your-username>/invaria.git
cd invaria
bun install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your keys:
```env
DATABASE_URL="file:./data/invaria.db"

# Clerk Authentication (enable Google OAuth in Clerk Dashboard)
CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_SIGN_IN_URL=/sign-in
CLERK_SIGN_UP_URL=/sign-up

# AI Deep-Dive Tutor (Groq primary + OpenRouter free-tier fallback)
AI_PRIMARY_PROVIDER=groq
GROQ_API_KEY=
GROQ_MODEL=openai/gpt-oss-20b
OPENROUTER_API_KEY=
OPENROUTER_MODEL=openrouter/free

# Code Execution Engine ("local", "remote", or "judge0")
CODE_RUNNER_PROVIDER=local
```

*(Optional — for zero-latency email in JWT, add `{ "email": "{{user.primary_email_address}}" }` in Clerk Dashboard → Sessions → Customize session token.)*

### 3. Push Database Schema & Seed 189 Problems
```bash
bun run db:generate
bun run db:push
bun run db:seed
```

### 4. Start the Dev Server
```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) and start mastering patterns!

---

## Deploying to Production (Free Tier · No Card Required)

### 1. Cloud Database (Turso)
Create a free [Turso](https://turso.tech/) database, set `DATABASE_URL="libsql://..."` and `TURSO_AUTH_TOKEN="..."` in `.env.local`, and push + seed the 16 patterns and 189 problems:
```bash
bun run db:push:turso
bun run db:seed
```

### 2. Docker Code Execution Backend (Render)
Deploy this repository on [Render](https://render.com/) as a **Docker** Web Service using the included `Dockerfile` (includes Node 22, Bun, OpenJDK, and Python 3):
- Set `PORT=10000`, `CODE_RUNNER_PROVIDER=local`, `REMOTE_RUNNER_SECRET=<random-secret>`, plus your Turso, Clerk, Groq, and OpenRouter env vars.

### 3. Fast Serverless Frontend (Vercel) — Optional Hybrid Setup
To serve the UI from Vercel with zero cold starts while delegating Java/TypeScript/Python execution to your Render Docker container:
1. Import this same GitHub repository into [Vercel](https://vercel.com/) (keep default Next.js build settings).
2. Add your Turso, Clerk, Groq, and OpenRouter env vars (skip `PORT` and `NODE_ENV`).
3. Add the remote runner variables:
   ```env
   CODE_RUNNER_PROVIDER=remote
   REMOTE_RUNNER_URL=https://<your-render-service>.onrender.com
   REMOTE_RUNNER_SECRET=<same-secret-as-render>
   ```
   *(Server-to-server execution is authenticated via a timing-safe `x-runner-secret` header and disabled unless `REMOTE_RUNNER_SECRET` is configured.)*

---

## Security & Rate Limiting

- **Tiered Rate Limiting:** `120 req/min` general API · `20 runs/min` code execution · `5 msgs/10 min` & `20 msgs/day` AI Tutor (plus global RPM guard) · `3 URL imports/hr`.
- **3-Layer AI Guardrails:** Pre-LLM zero-token jailbreak/secret/off-topic/codebase-gen filter, XML-isolated system prompt boundaries, and post-LLM secret redaction.
- **Zero Credential Exposure:** Public APIs and UI never expose API key status, environment variable names, internal model strings, or host binary versions.

---

<div align="center">
  <sub>Engineered by <a href="https://subhamoydatta.vercel.app/"><strong>Subhamoy Datta</strong></a> · If Invaria helps you master DSA patterns, consider giving it a ⭐ on GitHub!</sub>
</div>
