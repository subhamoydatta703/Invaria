# Invaria

**Pattern-wise Data Structures & Algorithms mastery workspace**, built around deliberate struggle, progressive hints, deep Socratic AI exploration, multi-language execution, and pattern transfer verification.

## The 10-Step Learning Loop

Invaria is designed around a disciplined, active-recall workflow:

1. **Read the problem** carefully without jumping to solutions.
2. **Think on pen & paper** (or use the built-in scratchpad).
3. **Struggle solo for 30–45 minutes** with the built-in focus timer.
4. **Unlock progressive hints** (Tier 1 nudge → Tier 2 invariant/data structure → Tier 3 step-by-step) only if stuck.
5. **Retry on your own** after each hint.
6. **Write & verify your code** against real test cases in **Java**, **TypeScript**, or **Python**.
7. **Ask the AI Deep-Dive Tutor** if you're still blocked.
8. **Understand the intuition & invariant**, not just the final code.
9. **Interrogate deeply** with unlimited follow-up questions until the pattern clicks.
10. **Prove mastery on a Pattern Twin** — solve another problem on the exact same pattern *solo* to confirm you truly learned it.

## Key Features

- **Pattern-Wise Curriculum** — Curated classic algorithmic patterns (Two Pointers, Sliding Window, Hash Map, Monotonic Stack, Binary Search, Linked Lists, Trees, Graphs, Dynamic Programming, Intervals & Greedy) with original problem writeups and external LeetCode links.
- **Multi-Language Code Engine** — Supports **Java** (default), **TypeScript**, and **Python** via a pluggable runner interface (`local` runner using your installed runtimes now; `Judge0`-ready for public deployment later).
- **AI Deep-Dive Tutor** — Context-aware tutor powered by **Groq** with automatic fallback to **OpenRouter** free-tier models (or vice versa).
- **Consistency & Mastery Tracking** — GitHub-style 365-day activity heatmap, solo vs. assisted solve tracking, and an automatic Step 10 Verification Queue.
- **Prisma ORM 7 + SQLite** — Type-safe schema & migrations (`data/invaria.db`) locally, ready to swap to PostgreSQL when publishing.

## Prerequisites

- [Bun](https://bun.sh/) (`>= 1.1`)
- Node.js (`>= 22.5`, for `node:sqlite` and native TypeScript stripping)
- Java JDK (`javac` + `java`) for running Java solutions
- Python 3 (`python`) for running Python solutions

## Getting Started

1. **Install dependencies:**
   ```bash
   bun install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and add your Groq and/or OpenRouter API keys:
   ```env
   AI_PRIMARY_PROVIDER=groq
   GROQ_API_KEY=your_groq_key
   OPENROUTER_API_KEY=your_openrouter_key
   ```

3. **Run the development server:**
   ```bash
   bun run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4
- **Editor:** Monaco Editor
- **Database:** Prisma ORM 7 + SQLite (`@prisma/adapter-libsql`, Turso-ready)
- **AI Providers:** Groq + OpenRouter (OpenAI-compatible fallback chain)
- **Package Manager:** Bun
