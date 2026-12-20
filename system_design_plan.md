# Invaria System Design Integration Plan

Status: Complete — All 4 Phases Shipped (gated behind "Coming Soon" in production until launch)
Owner: Invaria
Last updated: 2026-12-20

---

## 1. Vision

Extend Invaria from a pattern-wise DSA platform into a complete interview and real-world engineering preparation platform by adding:

1. A structured **System Design** track (fundamentals, Low-Level Design, High-Level Design).
2. **Project-Based Learning** attached to sections and tracks, so users apply what they learn in real software.

All learning material is built on **free resources** (YouTube, open-source repositories, free books, and engineering blogs), curated and ordered by Invaria, the same way the DSA track curates Striver, Nikhil Lohia, and NeetCode videos.

The goal: a user who completes Invaria should be able to (a) clear DSA and system design interview rounds, and (b) make sound design decisions in real projects.

---

## 2. Guiding Principles

These carry over Invaria's existing DSA philosophy so the new tracks feel native, not bolted on.

| Principle | DSA today | System Design / Projects equivalent |
|---|---|---|
| Struggle first | Struggle timer, hints locked behind early-hint safeguard | User writes their own design or implementation before reference material unlocks |
| Master the invariant | Pattern mental model per pattern | Core trade-off per building block (e.g. consistency vs availability, latency vs cost) |
| Gated AI | AI Tutor locked until first test run | AI Interviewer locked until the user submits a first design draft |
| Prove it solo | Step 10 Pattern Twin | Design Twin (similar system designed solo) and Project Twin |
| Verified, not self-reported | Hidden test cases | Hidden tests for LLD and mini-builds; rubric + AI review for HLD |
| Free resources only | Curated YouTube defaults + per-user custom video link | Same, extended to articles, docs, and repositories |

Additional rules:

- Projects and system design are **recommended, not mandatory** to progress in DSA.
- Quality over quantity. Ship a small number of excellent modules before expanding.
- Every external resource is verified before seeding (same process used for `src/data/problem-videos.json`). No unverified links.

---

## 3. Scope Overview

```mermaid
flowchart LR
  A["DSA Track (existing)"] --> B["System Design Fundamentals"]
  B --> C["Low-Level Design (LLD)"]
  C --> D["High-Level Design (HLD)"]
  A --> P1["Pattern Mini-Builds"]
  C --> P2["LLD Projects"]
  D --> P3["Capstone Projects"]
  P1 --> P3
  P2 --> P3
```

Four tracks after this plan is complete:

1. **DSA** (existing): 16 patterns, 189 problems.
2. **System Design Fundamentals**: building blocks and estimation.
3. **Low-Level Design**: OOP, SOLID, design patterns, machine-coding problems.
4. **High-Level Design**: case-study style distributed system design.

Plus **Projects** layered across tracks: mini-builds per section and capstones per track.

---

## 4. Curriculum

### 4.1 Track A: System Design Fundamentals

Purpose: vocabulary and mental models required before LLD and HLD.

| # | Module | Key concepts | Core trade-off (the "invariant") | Practice type |
|---|---|---|---|---|
| A1 | How the web works | DNS, HTTP/HTTPS, TCP vs UDP, TLS, REST vs gRPC vs WebSockets | Simplicity vs real-time capability | Concept check |
| A2 | Back-of-envelope estimation | QPS, storage, bandwidth, latency numbers, powers of two | Precision vs speed of reasoning | Numeric estimation (auto-graded with tolerance) |
| A3 | Scaling basics | Vertical vs horizontal scaling, stateless services, load balancers (L4 vs L7), algorithms | Cost vs headroom | Concept check + scenario |
| A4 | Caching | Cache-aside, write-through, write-back, TTL, eviction (LRU, LFU), CDN, cache stampede | Freshness vs latency | Scenario + LLD link (LRU Cache) |
| A5 | Databases | SQL vs NoSQL, indexing, normalization, ACID vs BASE | Flexibility vs guarantees | Scenario |
| A6 | Replication and partitioning | Leader-follower, multi-leader, sharding strategies, consistent hashing, hot keys | Write throughput vs complexity | Scenario + LLD link (Consistent Hashing) |
| A7 | Consistency and CAP | CAP, PACELC, strong vs eventual consistency, quorums | Consistency vs availability | Trade-off quiz |
| A8 | Async processing | Message queues, pub/sub, delivery semantics, idempotency, dead-letter queues | Latency vs reliability | Scenario |
| A9 | Reliability | Retries with backoff, timeouts, circuit breakers, rate limiting, health checks | Resilience vs resource cost | Scenario + LLD link (Rate Limiter) |
| A10 | Observability and security basics | Logging, metrics, tracing, authN vs authZ, secrets handling | Visibility vs overhead | Concept check |
| A11 | Storage and search internals | B-Trees vs LSM-Trees, WAL, Bloom filters, inverted indexes, CDC | Write amplification vs read latency | Trade-off quiz + scenario |
| A12 | Locking, idempotency, and transactions | Optimistic vs pessimistic locking, distributed locks, idempotency keys, Saga and Outbox pattern | Concurrency safety vs throughput | Scenario |

Real-world anchor: Invaria itself is used as a running case study (see Section 9).

### 4.2 Track B: Low-Level Design (LLD)

Purpose: object-oriented design and machine-coding rounds. This track reuses Invaria's existing code runner, Monaco editor, hidden tests, solo/assisted tracking, and Pattern Twins.

| # | Module | Problems (examples) | Verified by |
|---|---|---|---|
| B1 | OOP foundations | Encapsulation, inheritance vs composition, interfaces | Code exercises with tests |
| B2 | SOLID principles | Refactor-a-violation exercises | Behavioural tests on refactored code |
| B3 | Creational patterns | Singleton, Factory, Builder | Tests |
| B4 | Structural patterns | Adapter, Decorator, Facade, Proxy | Tests |
| B5 | Behavioural patterns | Strategy, Observer, State, Command, Chain of Responsibility | Tests |
| B6 | Classic data-structure designs | LRU Cache, LFU Cache, Min Stack, Time-based Key-Value Store | Operation-sequence tests |
| B7 | Concurrency basics | Thread-safe counter, producer-consumer, bounded blocking queue | Tests (Java and Python first) |
| B8 | Machine-coding problems | Parking Lot, Rate Limiter (token bucket, sliding window), Elevator, Splitwise, Snake and Ladder, Library Management, Vending Machine | Operation-sequence + hidden edge-case tests |

Pattern Twins for LLD (examples):

- LRU Cache to LFU Cache
- Token Bucket Rate Limiter to Sliding Window Rate Limiter
- Parking Lot to Vending Machine (state-driven designs)

### 4.3 Track C: High-Level Design (HLD)

Purpose: interview-style distributed system design.

Each case study follows the same fixed template (Section 6.3).

| # | Case study | Primary concepts exercised | Design Twin |
|---|---|---|---|
| C1 | URL Shortener | Hashing, key generation, caching, read-heavy scaling | Pastebin |
| C2 | Rate Limiter Service (distributed) | Redis counters, sliding windows, consistency | API Gateway throttling |
| C3 | Notification System | Queues, fan-out, retries, idempotency | Email digest service |
| C4 | Chat Application | WebSockets, presence, message ordering, storage | Live comments |
| C5 | News Feed | Fan-out on write vs read, ranking, caching | Activity timeline |
| C6 | Video Streaming | Blob storage, CDN, transcoding pipeline, adaptive bitrate | Podcast platform |
| C7 | Ride Matching | Geospatial indexing, real-time location, matching | Food delivery dispatch |
| C8 | Search Autocomplete | Trie, top-K, caching, data pipeline | Hashtag suggestions |
| C9 | Distributed Key-Value Store | Partitioning, replication, quorum, consistent hashing | Distributed cache |
| C10 | Online Code Judge | Sandboxing, job queues, worker pools, cold starts | Invaria itself (Section 9) |
| C11 | Ticket Booking / Seat Reservation | Optimistic vs pessimistic locking, seat holds with TTL, distributed locks, double-booking prevention | Payment / Ledger System (idempotency keys, Saga/Outbox) |
| C12 | Distributed Task Scheduler | Leases, heartbeats, fault tolerance, deduplication, cron execution at scale | Web Crawler (politeness queues, URL frontier, Bloom filters) |

### 4.4 Track D: Project-Based Learning

Projects attach at the **section level**, not per question.

| Granularity | Decision | Format |
|---|---|---|
| After each question | Not used | Optional one-line "Where this is used in real software" note only |
| After a lecture | Optional | Short "Apply it" exercise (10 to 20 minutes) |
| After a pattern or module | Yes | Mini-build (1 to 3 hours), runnable in the editor with hidden tests |
| After a full track | Yes | Capstone (multi-day), self-built and deployed with free tiers |

DSA pattern mini-builds (examples):

| Pattern | Mini-build |
|---|---|
| Sliding Window | Request rate limiter / trending words in last N minutes |
| Two Pointers | Merge two sorted event logs |
| Heap / Top-K | Leaderboard service |
| Trie | Search autocomplete engine |
| Graphs (BFS / Topological Sort) | Package dependency resolver |
| Intervals | Meeting room booking API |
| Hashing + Linked List | In-memory LRU cache |
| Binary Search | Version bisect tool (find first bad build) |
| Union Find | Social network friend-group counter |
| Dynamic Programming | Text diff (edit distance) utility |

Capstones (examples):

| Track | Capstone | Free stack suggestion |
|---|---|---|
| DSA + LLD | In-memory key-value store with TTL, LRU eviction, and snapshotting | Any language, runs locally |
| LLD | CLI task scheduler with priorities and retries | Any language |
| HLD | Production URL shortener with caching, rate limiting, analytics | Vercel (frontend), Render (API), Turso or Neon (DB), Upstash Redis (cache) on free tiers |
| HLD | Real-time chat with presence | Next.js + WebSockets on Render free tier |

Project rules:

- Spec and requirements are shown first. Reference implementation and walkthrough video unlock only after the user submits an attempt (or explicitly gives up, which marks it Assisted).
- Mini-builds are verified with hidden tests through the existing runner.
- Capstones are verified with a requirement checklist plus an optional AI review of a public GitHub repository URL.

---

## 5. Free Resource Library

All resources below are free to access. Every individual link is verified before seeding, using the same verification process as the YouTube video mapping. Resources that later go offline are replaced, and users can override any default with their own link (same per-user override model as `customVideoUrl`).

### 5.1 Video channels

| Resource | Best for |
|---|---|
| Gaurav Sen (YouTube) | HLD fundamentals and case studies |
| ByteByteGo (YouTube, free videos) | Visual explanations of building blocks |
| Hussein Nasser (YouTube) | Databases, networking, backend internals |
| Arpit Bhayani (YouTube) | Real-world system internals and engineering deep dives |
| Concept && Coding by Shrayansh (YouTube) | LLD and design patterns |
| Jordan Has No Life (YouTube) | Detailed HLD interview walkthroughs |
| Martin Kleppmann, Distributed Systems lecture series (YouTube, University of Cambridge) | Replication, consistency, consensus theory |
| MIT 6.824 / 6.5840 Distributed Systems lectures (free) | Advanced distributed systems |

### 5.2 Repositories and written material

| Resource | Best for |
|---|---|
| donnemartin/system-design-primer (GitHub) | Structured HLD reference and practice questions |
| ashishps1/awesome-low-level-design (GitHub) | LLD problems and pattern references |
| Refactoring.Guru (design patterns section) | Design pattern explanations with code |
| Google SRE Book (free online) | Reliability, monitoring, incident response |
| AWS Builders' Library | Real-world patterns: retries, backoff, load shedding |
| High Scalability blog | Real architecture breakdowns |
| Engineering blogs: Netflix, Uber, Discord, Cloudflare, Stripe, Meta | Real-world case studies per HLD module |

Optional (paid, not required): "Designing Data-Intensive Applications" by Martin Kleppmann. Invaria never requires paid material.

### 5.3 Resource data format

Proposed file: `src/data/design-resources.json`, keyed by lesson slug.

```json
{
  "caching-fundamentals": {
    "videos": [{ "videoId": "<verified-id>", "title": "...", "channel": "..." }],
    "reading": [{ "url": "https://...", "title": "...", "source": "..." }]
  }
}
```

---

## 6. Practice and Verification Model

The hardest problem in system design learning is grading open-ended answers. Invaria uses the strongest verification available for each exercise type.

| Exercise type | Used in | Verification | Confidence |
|---|---|---|---|
| Concept check (MCQ / multi-select) | Fundamentals | Auto-graded | High |
| Numeric estimation | Fundamentals (A2) | Auto-graded with tolerance range (for example within 2x of reference) | High |
| Trade-off scenario | Fundamentals | Auto-graded choice plus a short written justification reviewed by AI | Medium |
| LLD code | LLD, mini-builds | Hidden tests via existing runner | High |
| HLD design | HLD | Template completeness check plus rubric-based AI Interviewer review | Medium |
| Capstone | Projects | Checklist plus optional AI repository review | Medium |

### 6.1 LLD code verification (runner extension)

The current harness calls a single function on `Solution`. LLD requires class-based, multi-operation tests (LeetCode-style "design" problems).

Proposed `DriverMeta` extension:

```ts
type DriverMode = "function" | "class_ops";

interface DriverMeta {
  mode?: DriverMode; // default "function" (keeps all 189 DSA problems unchanged)
  className?: string; // e.g. "LRUCache"
  // existing fields unchanged
}
```

Test case format for `class_ops`:

```json
{
  "id": "lru-1",
  "operations": ["LRUCache", "put", "put", "get", "put", "get"],
  "args": [[2], [1, 1], [2, 2], [1], [3, 3], [2]],
  "expected": [null, null, null, 1, null, -1]
}
```

Harness changes in `src/lib/runner/harnesses.ts` (Java, TypeScript, Python):

- Instantiate `className` with the first operation's args.
- Invoke each subsequent method in order, collecting return values (void returns serialize as `null`).
- Reuse existing per-case timing, stdout capture, error capture, and comparison logic.

No changes are needed to the Render deployment model; the remote runner already executes whatever harness the shared code builds.

### 6.2 Concurrency exercises

Concurrency tests are non-deterministic. Initial approach:

- Run each concurrency test multiple times inside one execution.
- Assert invariants (final counts, no lost items, bounded size), not interleavings.
- Start with Java and Python only; TypeScript is excluded from B7.

### 6.3 HLD design template

Every HLD case study uses the same structured submission template, which is also the rubric:

1. Functional requirements
2. Non-functional requirements (scale, latency, availability, consistency)
3. Back-of-envelope estimates (QPS, storage, bandwidth)
4. API design
5. Data model and storage choice (with justification)
6. High-level architecture diagram
7. Deep dive on two components
8. Bottlenecks, failure modes, and mitigations
9. Trade-offs made and alternatives rejected

Completeness of each section is checked automatically (non-empty, minimum length, required keywords present where applicable) before AI review is allowed.

**45-minute Interview Pacing Timer:** Every HLD exercise includes an optional 45-minute interview mode timer with section pacing checkpoints (~5m requirements, ~5m estimation, ~15m high-level design, ~15m deep dives, ~5m bottlenecks and trade-offs), mirroring the DSA 30m/45m struggle timer.

### 6.4 AI Interviewer (extension of the existing AI Tutor)

Gating: locked until the user submits a complete first draft of the template.

Modes (mirroring existing Tutor modes):

| Mode | Behaviour |
|---|---|
| Interviewer | Asks follow-up questions one at a time ("What happens at 10x traffic?", "How do you handle a hot key?") |
| Rubric Review | Scores each template section against the reference rubric and returns structured feedback |
| Trade-off Probe | Challenges one specific decision and asks for alternatives |
| Concept Explain | Explains a building block the user is weak on, with links to curated resources |

Implementation notes:

- Reuses existing provider stack (Groq primary, OpenRouter fallback) and existing guardrails and rate limiting.
- Rubric Review uses structured JSON output with per-section scores and comments so results are stored and comparable over time.
- The AI never produces a full reference design before the user's own attempt; same "no spoon-feeding" rule as the DSA tutor.
- AI feedback is labelled as guidance, not a definitive grade, because open-ended evaluation can vary.

### 6.5 Diagram support

Options, in order of preference:

1. Excalidraw embed (`@excalidraw/excalidraw`, MIT license), stored as JSON per submission.
2. Mermaid text diagrams as a lightweight fallback (renderable, diffable, AI-readable).

The AI Interviewer reads the Mermaid text, or a component list extracted from the Excalidraw JSON, to review the architecture.

---

## 7. Product and UX Integration

### 7.1 Navigation

- Sidebar adds: `System Design` and `Projects`.
- DSA remains the default landing experience.

### 7.2 Proposed routes

| Route | Purpose |
|---|---|
| `/design` | System design hub: Fundamentals, LLD, HLD progress overview |
| `/design/[module]` | Module page: mental model, core trade-off, lessons, exercises |
| `/design/lessons/[slug]` | Lesson: curated video + reading + "Apply it" exercise |
| `/design/practice/[slug]` | Exercise workspace (quiz, estimation, scenario, or HLD template) |
| `/problems/[slug]` | Unchanged; LLD code problems reuse the existing workspace |
| `/projects` | Project catalog: mini-builds and capstones, filterable by track |
| `/projects/[slug]` | Project spec, milestones, submission, and reference unlock |

### 7.3 Workspace behaviour

- LLD problems open in the existing `ProblemWorkspace` with Practice and Interview modes, timer, hints, video modal, and AI Tutor, unchanged.
- HLD workspace: left pane shows prompt, constraints, 45-minute pacing checkpoints, and resources (locked until draft submitted); right pane shows the template editor and diagram canvas.
- Video modal and per-user custom link override are reused for design lessons.

### 7.4 Dashboard integration

- Separate mastery gauges: DSA Solo Mastery, LLD Solo Mastery, HLD Readiness.
- Activity heatmap counts design and project activity alongside DSA submissions.
- "Next up" recommendations can suggest a mini-build after a pattern is mastered.

---

## 8. Data Model (Prisma, proposed)

Design goal: reuse existing models where possible to avoid duplication.

### 8.1 Reuse for LLD

Add a `track` field to `Pattern` so LLD modules reuse `Pattern`, `Problem`, `ProblemProgress`, `Attempt`, and `AiMessage` unchanged:

```prisma
model Pattern {
  // existing fields
  track String @default("dsa") // "dsa" | "lld"
  @@index([track, orderIndex])
}
```

DSA queries add `where: { track: "dsa" }` so existing pages are unaffected.

### 8.2 New models for Fundamentals, HLD, and Projects

```prisma
model DesignModule {
  id          String   @id @default(cuid())
  slug        String   @unique
  track       String   // "fundamentals" | "hld"
  name        String
  description String
  coreTradeoff String
  orderIndex  Int
  lessons     DesignLesson[]
  exercises   DesignExercise[]
  @@index([track, orderIndex])
}

model DesignLesson {
  id           String  @id @default(cuid())
  slug         String  @unique
  moduleId     String
  module       DesignModule @relation(fields: [moduleId], references: [id], onDelete: Cascade)
  title        String
  contentMd    String
  orderIndex   Int
  progress     DesignLessonProgress[]
}

model DesignLessonProgress {
  id             String   @id @default(cuid())
  userId         String
  lessonId       String
  lesson         DesignLesson @relation(fields: [lessonId], references: [id], onDelete: Cascade)
  completed      Boolean  @default(false)
  customVideoUrl String?
  updatedAt      DateTime @updatedAt
  @@unique([userId, lessonId])
  @@index([userId])
}

model DesignExercise {
  id            String  @id @default(cuid())
  slug          String  @unique
  moduleId      String
  module        DesignModule @relation(fields: [moduleId], references: [id], onDelete: Cascade)
  kind          String  // "concept" | "estimate" | "scenario" | "hld"
  promptMd      String
  payloadJson   String  // options, tolerance ranges, rubric, template config
  referenceMd   String  // unlocked only after first attempt
  twinSlug      String?
  submissions   DesignSubmission[]
}

model DesignSubmission {
  id              String   @id @default(cuid())
  userId          String
  exerciseId      String
  exercise        DesignExercise @relation(fields: [exerciseId], references: [id], onDelete: Cascade)
  answerJson      String   // template sections, choices, numeric answers
  diagramJson     String?
  durationSeconds Int      @default(0)
  score           Float?
  feedbackJson    String?  // structured AI rubric feedback
  status          String   // "draft" | "submitted" | "reviewed_solo" | "reviewed_assisted"
  createdAt       DateTime @default(now())
  @@index([userId, exerciseId, createdAt])
}

model Project {
  id            String  @id @default(cuid())
  slug          String  @unique
  kind          String  // "mini_build" | "capstone"
  track         String  // "dsa" | "lld" | "hld"
  linkedPatternSlug String?
  title         String
  specMd        String
  checklistJson String
  problemSlug   String? // mini-builds verified via existing Problem + runner
  referenceMd   String
  submissions   ProjectSubmission[]
}

model ProjectSubmission {
  id          String   @id @default(cuid())
  userId      String
  projectId   String
  project     Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)
  repoUrl     String?
  checklistJson String
  aiReviewJson  String?
  status      String   // "in_progress" | "completed_solo" | "completed_assisted"
  createdAt   DateTime @default(now())
  @@index([userId, projectId])
}
```

Migration notes:

- Extend `prisma/push-turso.ts` to add the `track` column and create new tables idempotently on existing Turso databases (same approach used for `customVideoUrl`).
- Extend `src/lib/curriculum-cache.ts` with cached design curriculum queries under a separate cache tag.
- Seed content from versioned JSON files in `prisma/` (same pipeline as the DSA seed).

---

## 9. Invaria as a Real-World Case Study

Invaria's own architecture is a strong, authentic teaching asset. A dedicated case study (C10 Online Code Judge) and "In Invaria" callouts inside fundamentals modules can reference real decisions:

| Concept | Where it appears in Invaria |
|---|---|
| Hybrid deployment | Vercel frontend delegating code execution to a Render Docker runner |
| Cold starts | Render free-tier sleep, warmup endpoint, keep-warm pings while a workspace is visible |
| Retries with backoff | Remote runner retry on 502/503/504 within a fixed time budget |
| Rate limiting | Middleware and per-route rate limits |
| Caching and invalidation | `unstable_cache` with tags, `revalidatePath` after submissions |
| Shared-secret service auth | Runner endpoint protected by a timing-safe secret comparison |
| Database at the edge | Prisma with libSQL adapter, SQLite locally and Turso in production |
| Sandboxed execution | Temp directories, process timeouts, memory flags for JVM and Node |
| Concurrency & load shedding | Concurrency-1 execution queue (`withExecutionLock`) with bounded queue depth and HTTP 429 backpressure |

Rules: case-study content never exposes secrets, environment values, or internal URLs. Only architecture and reasoning.

---

## 10. Phased Roadmap (4 Phases)

```mermaid
flowchart LR
  P1["Phase 1: Foundations & LLD Pilot"] --> P2["Phase 2: Fundamentals & Mini-Builds"]
  P2 --> P3["Phase 3: HLD & AI Interviewer"]
  P3 --> P4["Phase 4: Full Expansion, Capstones & Dashboard"]
```

### Phase 1: Foundations & LLD Pilot — COMPLETED

- [x] Stabilize DSA track and add `track` field (`"dsa" | "lld"`) to `Pattern`, scoping existing DSA queries and updating `prisma/push-turso.ts` (pushed to Turso).
- [x] Implement `class_ops` driver mode in Java, TypeScript, and Python harnesses (`src/lib/runner/harnesses.ts`, `src/lib/runner/local.ts`).
- [x] Add `System Design` navigation, `/design` hub, and production feature-flag gate (`src/lib/feature-flags.ts` — live in local dev, "Coming Soon" in production until full launch).
- [x] Ship LLD pilot (`prisma/seed-lld.ts`, seeded into Turso): module B6 (LRU Cache, LFU Cache, Min Stack, Time-based KV Store) and 4 machine-coding problems from B8 (Parking Lot, Rate Limiter, Vending Machine, Splitwise) with hidden tests and Pattern Twins.
- [x] Verified 27/27 real runner executions (8 LLD problems + DSA regression across Java, TypeScript, Python) and clean `bun run build`.

Note: All 8 LLD problem videos + 4 Mini-Build videos were resolved and oEmbed-verified in Phase 2 (`src/data/problem-videos.json`).

### Phase 2: System Design Fundamentals & Pattern Mini-Builds — COMPLETED

- [x] Added `DesignModule`, `DesignLesson`, `DesignLessonProgress`, `DesignExercise`, `DesignSubmission`, `Project`, and `ProjectSubmission` Prisma models, pushed to Turso, and extended `src/lib/curriculum-cache.ts`.
- [x] Shipped DSA-matched `/design` catalog (`DesignCatalogClient.tsx`) with concept & production-symptom search (`high latency`, `load balancing`, `caching`, `race condition`, `slow query`, `502`, `sharding`) and track filters.
- [x] Shipped Fundamentals modules A1–A12 (`prisma/seed-design.ts`) structured as: **Watch (embedded oEmbed-verified YouTube lectures)** → **Visualize (Mermaid diagram)** → **1. What It Is & How It Works** → **2. Real Problems & How to Solve Them** → **3. How to Implement in Your Project** (copyable code/SQL/Nginx) → **Free Docs/Blogs** → **Auto-Graded Practice Check** (Concept, Estimation, Scenario).
- [x] Resolved and oEmbed-verified 37 real YouTube videos across A1–A12 (`src/data/design-resources.json`) and all 8 LLD + 4 Mini-Build problems (`src/data/problem-videos.json`) via `scripts/resolve-design-videos.ts`, plus per-user custom video override.
- [x] Shipped `/projects` and `/projects/[slug]` with 4 runnable Pattern Mini-Builds (Sliding Window Rate Limiter, Live Leaderboard, Search Autocomplete, Package Dependency Resolver) verified 12/12 across Java, TypeScript, and Python.
- [x] Kept all `/design/*` and `/projects/*` routes live in local dev and gated ("Coming Soon") in production via `isSystemDesignEnabled()`.

### Phase 3: High-Level Design (HLD) & AI Interviewer — COMPLETED

- [x] Shipped the two-mode HLD workspace (`/design/practice/[slug]` via `HldWorkspaceClient.tsx`): **`1. Study Playbook & Videos`** (embedded verified YouTube lectures, clickable A1–A12 prerequisite links, production reference Mermaid diagram, scale math, API/DB schema, failure modes, and copyable project code) and **`2. Design & AI Interview`** (9-section structured template, `x/9 ready` completeness tracker, 45-minute pacing timer with checkpoints, live `<MermaidDiagram />` preview, draft save, and reference architecture unlock).
- [x] Shipped the gated Staff-Engineer **AI Interviewer** API (`/api/design/interview`) reusing `generateAiTutorReply` (Groq primary / OpenRouter fallback), `enforceRateLimit(req, "ai_chat", userId)`, and `sanitizeAssistantOutput` — locked with HTTP `403` until a complete design is submitted; supports `rubric` (persisted structured JSON scorecard + `score` + `reviewed_solo`/`reviewed_assisted`), `interviewer`, `tradeoff`, and `concept` modes.
- [x] Authored, seeded into Turso (`prisma/seed-hld.ts`), and verified 8 oEmbed YouTube lectures (`src/data/design-resources.json`) for the first 4 HLD case studies with Design Twins: **C1 URL Shortener**, **C2 Distributed Rate Limiter**, **C3 Notification System**, and **C10 Online Code Judge (Invaria architecture case study)**.
- [x] Wired High-Level Design (HLD) and a clickable **4-Step Learning Path** into `/design` (`DesignCatalogClient.tsx`), auto-collapsed sidebar on `/design/practice/*` (`AppShell.tsx`), bypassed `unstable_cache` for design modules in local dev (`curriculum-cache.ts`), and kept production gated behind "Coming Soon" via `isSystemDesignEnabled()`.

### Phase 4: Full Track Expansion, Capstones & Dashboard Integration — COMPLETED

- [x] Expanded Fundamentals with **A13: Microservices, API Gateway & Object Storage (S3/R2)** (`prisma/seed-design.ts`) and expanded LLD with 6 Java-first foundation playbooks (`prisma/seed-lld-foundations.ts`): **B1 Java OOP & UML Relationships**, **B2 SOLID Principles (Before → After Java Code)**, **B3 Creational Patterns**, **B4 Structural Patterns**, **B5 Behavioral Patterns**, and **B7 Java Concurrency & Thread Safety** — each with oEmbed-verified YouTube videos, UML/sequence Mermaid diagrams, production fixes, complete Java code, and auto-graded checks.
- [x] Expanded HLD with all remaining 8 case studies (`prisma/seed-hld-expanded.ts`): **C4 Real-Time Chat**, **C5 News Feed**, **C6 Video Streaming**, **C7 Ride Matching**, **C8 Search Autocomplete**, **C9 Distributed KV Store**, **C11 Ticket Booking**, and **C12 Distributed Task Scheduler** — bringing HLD to full 12/12 coverage (`C1`–`C12`) and total verified video coverage to **31 modules / 68 oEmbed-verified YouTube videos** (`src/data/design-resources.json`).
- [x] Shipped 3 Track Capstones (`prisma/seed-projects.ts`: In-Memory KV Store, Production URL Shortener, Real-Time Chat) with persisted requirement checklists and optional **AI GitHub Repository Review** (`/api/projects/review`, public GitHub API only, rate-limited, sanitized).
- [x] Integrated **System Design & Projects Readiness** metrics into the Dashboard (`src/app/page.tsx`, gated behind `isSystemDesignEnabled()` so production remains cleanly behind "Coming Soon" until ready to ungate).

---

## 11. Success Metrics

| Metric | Target signal |
|---|---|
| LLD solo-solve rate | Comparable to DSA solo-solve rate |
| Twin completion rate | Majority of assisted solves followed by a solo twin |
| HLD template completeness | Most submissions complete all 9 sections |
| AI Interviewer follow-up engagement | Users answer multiple follow-ups per session |
| Mini-build completion after pattern mastery | Rising share of users completing at least one mini-build |
| Resource link health | Broken-link rate near zero after periodic verification runs |

---

## 12. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Scope creep dilutes DSA quality | High | Phase 1 gate: DSA must stay green under regression; phased rollout with exit criteria |
| Open-ended HLD grading is inconsistent | Medium | Fixed template, rubric with structured output, completeness checks before AI, AI labelled as guidance |
| Content production workload | High | Start with small high-quality pilots; reuse JSON seed pipeline |
| Free resources disappear or change | Medium | Periodic link verification script (extend `scripts/resolve-youtube-videos.ts`); per-user override |
| Concurrency tests are flaky | Medium | Invariant-based assertions, repeated runs, Java and Python only at first |
| Higher runner load (LLD, mini-builds) | Medium | Existing timeouts and memory flags; keep-warm and retry logic; monitor Render memory |
| AI cost and rate limits | Medium | Gating, existing rate limiter, Groq primary with OpenRouter fallback |
| Users skip struggle by reading references | Medium | Reference unlock only after attempt; give-up marks attempt as Assisted |

---

## 13. Open Decisions

1. Diagram tool: Excalidraw embed versus Mermaid-only for the first HLD release.
2. ~~Whether LLD concurrency (B7) ships in Phase 1 or is deferred to Phase 4.~~ *(Resolved: deferred to Phase 4.)*
3. Whether capstone repository review is AI-only or also supports peer review later.
4. Tolerance policy for estimation answers (fixed multiplier versus per-question range).
5. Whether System Design gets its own Settings preferences (default track, interview mode for HLD).

---

## 14. Launch Checklist (Ready When You Are)

1. Test all 4 tracks locally at `http://localhost:3000/design`, `http://localhost:3000/projects`, and the Dashboard (`http://localhost:3000`).
2. When ready to open System Design & Projects to production users, flip `isSystemDesignEnabled()` in `src/lib/feature-flags.ts` (or set `NEXT_PUBLIC_ENABLE_SYSTEM_DESIGN=true` in Vercel Environment Variables).
