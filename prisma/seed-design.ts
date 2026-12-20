import type { DesignExercisePayload } from "../src/types/design";

export interface DesignModuleSeed {
  slug: string;
  track: "fundamentals" | "hld";
  code: string;
  name: string;
  description: string;
  coreTradeoff: string;
  invariaNote: string;
  linkedLldSlug?: string;
  orderIndex: number;
  lesson: {
    slug: string;
    title: string;
    contentMd: string;
    diagramMermaid: string;
  };
  exercise: {
    slug: string;
    title: string;
    kind: "concept" | "estimate" | "scenario";
    promptMd: string;
    payload: DesignExercisePayload;
    referenceMd: string;
  };
}

export const FUNDAMENTALS_MODULES: DesignModuleSeed[] = [
  {
    slug: "a1-how-the-web-works",
    track: "fundamentals",
    code: "A1",
    name: "How the Web Works",
    description:
      "Trace a request from DNS lookup and TLS handshake to HTTP/REST, gRPC, and persistent WebSocket connections.",
    coreTradeoff: "Simplicity & cacheability (HTTP/REST) vs. low-latency bi-directional streaming (gRPC/WebSockets)",
    invariaNote:
      "Invaria uses standard HTTPS REST endpoints (`/api/execute`, `/api/progress`) for stateless CRUD & execution requests, keeping CDN/edge routing simple without holding stateful WebSocket connections on serverless Vercel functions.",
    orderIndex: 1,
    lesson: {
      slug: "a1-how-the-web-works-lesson",
      title: "Request Lifecycle & Transport Protocols",
      diagramMermaid: `flowchart LR
  Client["Browser / Client"] -->|1. DNS Lookup| DNS["DNS Resolver"]
  Client -->|2. TCP + TLS Handshake| Edge["CDN / Load Balancer"]
  Edge -->|3. HTTP/REST or gRPC| API["App Server"]
  API -->|4. Query| DB["Database"]`,
      contentMd: `### 1. What It Is & How It Works
Every web request follows a strict layered path: **DNS** resolves the domain name to an IP address (cached via TTL), **TCP + TLS** opens an encrypted reliable connection (or **UDP/QUIC** for HTTP/3), and an **application protocol** carries the payload:
- **HTTP/REST (JSON):** Stateless request-response — best default for public APIs, browsers, and CDN caching.
- **Server-Sent Events (SSE):** Unidirectional server-to-client stream over plain HTTP — ideal for AI token streaming and live feeds.
- **WebSockets:** Persistent full-duplex TCP connection — required when both client and server push continuously (chat, collaborative editors, multiplayer).
- **gRPC (HTTP/2 + Protobuf):** Compact binary RPC with strict contracts — ideal for internal microservice-to-microservice calls.

### 2. Real Problems & How to Solve Them
- **Problem: High API latency on every page load** → Check if the client is making sequential waterfall requests or uncached REST calls. **Fix:** Enable HTTP/2 multiplexing, run independent fetches with \`Promise.all\`, and add \`Cache-Control\` headers at the CDN edge.
- **Problem: Polling every 1 second overloads your backend** → Short polling burns CPU and bandwidth even when nothing changed. **Fix:** Switch to **Server-Sent Events (SSE)** for one-way server streams (AI chat, notifications) or **WebSockets** for two-way live updates (chat, collaborative cursors).
- **Problem: Slow microservice-to-microservice JSON calls** → JSON parsing and text headers add overhead at high QPS. **Fix:** Use **gRPC over HTTP/2 + Protobuf** for internal service calls.

### How to Implement in Your Project
Use standard REST for CRUD, SSE for streaming server responses, and add compression + keep-alive:

\`\`\`ts
// Example: Streaming server updates with SSE (no WebSocket server needed)
export async function GET() {
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue("data: connected\\n\\n");
      // Push live updates as they arrive, then controller.close()
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
    },
  });
}
\`\`\`

### Protocol Cheat Sheet
- **DNS → TCP + TLS → HTTP:** DNS resolves IP (cached by TTL), TLS 1.3 adds ~1 RTT.
- **TCP vs. UDP:** Use TCP when order & delivery matter (APIs, payments); use UDP/QUIC when low latency beats dropped packets (video calls, gaming, HTTP/3).`,
    },
    exercise: {
      slug: "a1-protocol-selection",
      title: "Choose the Right Communication Protocol",
      kind: "concept",
      promptMd:
        "You are designing a real-time stock ticker & collaborative chat widget where both clients and servers push sub-second updates continuously.",
      payload: {
        kind: "concept",
        question: "Which protocol best fits bi-directional, low-latency continuous updates from a browser?",
        options: [
          { id: "a", label: "HTTP/1.1 Short Polling every 500ms" },
          { id: "b", label: "WebSockets (persistent full-duplex TCP connection)" },
          { id: "c", label: "Server-Sent Events (SSE) only" },
          { id: "d", label: "SMTP over TLS" },
        ],
        correctOptionId: "b",
        explanation:
          "WebSockets provide true full-duplex (bi-directional) messaging over a single persistent TCP connection, avoiding repeated HTTP header overhead from polling and supporting client-to-server pushes unlike SSE.",
      },
      referenceMd:
        "**Protocol Decision Rule:** Use **REST** for standard CRUD, **SSE** for server-only streams (like AI token output), **WebSockets** for bi-directional real-time apps (chat, multiplayer), and **gRPC** for high-throughput internal service-to-service RPCs.",
    },
  },
  {
    slug: "a2-back-of-envelope-estimation",
    track: "fundamentals",
    code: "A2",
    name: "Back-of-Envelope Estimation",
    description:
      "Quickly estimate QPS, peak traffic, storage, and bandwidth using powers of two and standard latency numbers.",
    coreTradeoff: "Speed of order-of-magnitude reasoning vs. false precision",
    invariaNote:
      "Before deploying Invaria's code runner on a 512 MB Render container, rough memory math (~200 MB Node + ~250 MB javac = ~450 MB) immediately proved that 2 concurrent Java compiles would OOM — leading directly to the concurrency-1 queue.",
    orderIndex: 2,
    lesson: {
      slug: "a2-back-of-envelope-estimation-lesson",
      title: "QPS, Storage & Latency Cheat Sheet",
      diagramMermaid: `flowchart LR
  DAU["Daily Active Users"] --> QPS["Avg QPS = Daily Reqs / 86,400 (~10^5)"]
  QPS --> Peak["Peak QPS = 2x to 5x Avg QPS"]
  QPS --> Storage["5-Year Storage = Daily Writes x Payload x 1,825"]`,
      contentMd: `### 1. What It Is & How It Works
Back-of-the-envelope estimation uses rough order-of-magnitude math to figure out **what hardware, caching, or sharding your system actually needs** before you draw a single box:
- **Traffic (QPS):** Convert Daily Active Users (DAU) into Queries Per Second using \`86,400 seconds/day ≈ 10^5\`. Multiply by \`2x–5x\` for peak traffic spikes.
- **Storage:** Multiply daily writes × average payload bytes × retention days (e.g., \`5 years ≈ 1,825 days\`) × replication factor.
- **Memory & Bandwidth:** Estimate how much of the hot working set (often the top 20% of requests) needs to fit in RAM/Redis, and how many MB/s cross the network.

### 2. Real Problems & How to Solve Them
- **Problem: Container crashes with Out-Of-Memory (502 errors) in production** → You didn't budget memory per concurrent request. **Fix:** Estimate \`Base App RAM + (Concurrent Jobs × RAM per Job)\` and cap concurrency so you stay under container limits.
- **Problem: Surprise cloud bill or disk full after 6 months** → Unbounded logging or uncompressed uploads. **Fix:** Multiply \`Daily Writes × Payload Size × 365\` up front, add retention TTLs, and move blobs to object storage (S3/R2).
- **Problem: Over-engineering a 50 QPS app with Kafka + 10 microservices** → Always calculate QPS first. A single well-indexed PostgreSQL instance handles **1,000+ QPS** easily.

### How to Size Your Own Project (5-Minute Formula)
\`\`\`text
1. Avg QPS      = Daily Requests / 86,400   (shortcut: / 100,000)
2. Peak QPS     = Avg QPS * 3               (design for peak, not average)
3. Yearly Disk  = Daily Writes * Row Bytes * 365 * ReplicationFactor
4. Memory Budget = Base Runtime + (Max Concurrent Jobs * Job Peak RAM)
\`\`\`

### Latency Numbers to Memorize
- **RAM lookup:** ~100 ns · **Redis (same DC):** ~0.5–1 ms
- **SSD random read:** ~0.1–1 ms · **Cross-continent RTT:** ~100–150 ms`,
    },
    exercise: {
      slug: "a2-qps-estimation",
      title: "Estimate Average Write QPS",
      kind: "estimate",
      promptMd:
        "A URL shortener has **10 million daily active users**, and each user creates an average of **2 new short URLs per day**. Estimate the **average write QPS** (queries per second).",
      payload: {
        kind: "estimate",
        question: "What is the approximate average write QPS?",
        unit: "QPS",
        expectedValue: 231,
        minAcceptable: 150,
        maxAcceptable: 350,
        hintFormula: "Total daily writes = 10M × 2 = 20,000,000. Divide by 86,400 seconds/day (or ~100,000 for rough mental math).",
      },
      referenceMd:
        "**Exact math:** `20,000,000 / 86,400 ≈ 231 QPS`. Using the interview shortcut `20,000,000 / 100,000 = 200 QPS` lands right inside the acceptable order-of-magnitude range! Peak write QPS (3x) would be `~600–700 QPS`, which a single well-indexed PostgreSQL primary handles comfortably.",
    },
  },
  {
    slug: "a3-scaling-and-load-balancing",
    track: "fundamentals",
    code: "A3",
    name: "Scaling Basics & Load Balancing",
    description:
      "Scale stateless application tiers horizontally behind L4/L7 load balancers using the right routing algorithm.",
    coreTradeoff: "Operational simplicity (vertical scaling) vs. fault tolerance and elastic headroom (horizontal scaling)",
    invariaNote:
      "Invaria's Vercel frontend scales horizontally automatically because user sessions live in signed Clerk tokens and DB state lives in Turso — zero in-memory session state on web nodes.",
    orderIndex: 3,
    lesson: {
      slug: "a3-scaling-and-load-balancing-lesson",
      title: "Stateless Scaling & L4 vs. L7 Load Balancers",
      diagramMermaid: `flowchart LR
  Users["Users"] --> LB["L7 Load Balancer (TLS + Routing)"]
  LB --> S1["Stateless App Server 1"]
  LB --> S2["Stateless App Server 2"]
  LB --> S3["Stateless App Server 3"]
  S1 --> Store["Shared Session / DB Store"]
  S2 --> Store
  S3 --> Store`,
      contentMd: `### 1. What It Is & How It Works
A **Load Balancer** sits in front of a pool of backend servers and distributes incoming traffic so no single machine gets overwhelmed or becomes a single point of failure:
- **Vertical vs. Horizontal Scaling:** Vertical scaling buys a bigger machine (simple, hard ceiling). Horizontal scaling adds more **stateless** servers behind a load balancer (elastic, fault-tolerant).
- **Layer 4 (Transport) vs. Layer 7 (Application):** L4 routes purely on IP & TCP/UDP port with minimal overhead. L7 terminates TLS and inspects HTTP URLs, headers, and cookies to route smartly (\`/api\` vs \`/static\`).
- **Core Algorithms:** **Round Robin** (uniform work), **Least Connections** (varying request durations), and **Consistent Hashing** (sticky cache locality).

### 2. Real Problems & How to Solve Them
- **Problem: Users get randomly logged out after adding a 2nd server** → Sessions were stored in server RAM. **Fix:** Make app servers **stateless** — store sessions in Redis or signed JWT cookies so any server can handle any request.
- **Problem: Some servers hit 100% CPU while others sit idle** → Round Robin sends heavy 5-second jobs and fast 5ms requests blindly. **Fix:** Switch load balancer to **Least Connections** and move heavy jobs to an async worker queue.
- **Problem: Single server deploy causes downtime** → No health checks or redundant instances. **Fix:** Run 2+ instances behind an L7 load balancer with a lightweight \`GET /health\` probe.

### How to Implement in Your Project (Nginx L7 Load Balancer)
\`\`\`nginx
upstream app_pool {
    least_conn;                  # Route to least-busy server
    server 10.0.0.11:3000 max_fails=3 fail_timeout=15s;
    server 10.0.0.12:3000 max_fails=3 fail_timeout=15s;
}

server {
    listen 443 ssl http2;
    location / {
        proxy_pass http://app_pool;
        proxy_connect_timeout 5s;
        proxy_read_timeout 30s;
    }
}
\`\`\`

### L4 vs. L7 Quick Rule
- **L4 (TCP/UDP):** Fastest, routes by IP/port only.
- **L7 (HTTP/HTTPS):** Inspects URL paths/headers, terminates TLS, routes \`/api\` vs \`/static\`.`,
    },
    exercise: {
      slug: "a3-lb-algorithm-choice",
      title: "Select the Best Load Balancing Strategy",
      kind: "scenario",
      promptMd:
        "Your backend handles both fast metadata lookups (5ms) and heavy PDF export jobs (8 seconds) on the same server pool. Under Round Robin, some servers pile up slow jobs and time out while others sit idle.",
      payload: {
        kind: "scenario",
        question: "Which load balancing strategy fixes this imbalance best?",
        options: [
          {
            id: "least_conn",
            label: "Least Connections (plus separating heavy jobs onto an async worker queue)",
            rationale: "Routes new traffic to the least-busy node immediately, and offloading 8s jobs prevents head-of-line blocking.",
          },
          {
            id: "random",
            label: "Random server selection",
            rationale: "Still ignores active in-flight work on each server.",
          },
          {
            id: "ip_hash",
            label: "Client IP Hash",
            rationale: "Pins users to one server, making uneven heavy-job load worse.",
          },
        ],
        recommendedOptionId: "least_conn",
        minJustificationChars: 20,
      },
      referenceMd:
        "**Recommended:** **Least Connections** immediately fixes uneven in-flight request durations by sending new traffic to nodes with the fewest active connections. For long-term resilience, split 8-second PDF exports onto an asynchronous worker pool behind a queue (Module A8).",
    },
  },
  {
    slug: "a4-caching-and-cdns",
    track: "fundamentals",
    code: "A4",
    name: "Caching & CDNs",
    description:
      "Slash read latency and database load using CDNs, cache-aside, write-through, TTLs, eviction policies, and stampede protection.",
    coreTradeoff: "Data freshness vs. read latency and database protection",
    invariaNote:
      "Invaria caches static curriculum metadata with Next.js `unstable_cache` (300s TTL + tag-based invalidation) while querying per-user progress live, then calls `revalidatePath` immediately after a submission so counts stay fresh.",
    linkedLldSlug: "lld-lru-cache",
    orderIndex: 4,
    lesson: {
      slug: "a4-caching-and-cdns-lesson",
      title: "Caching Patterns, Eviction & Stampedes",
      diagramMermaid: `flowchart LR
  App["App Server"] -->|1. Read key| Cache["Redis / In-Memory Cache"]
  Cache -.->|2. Cache Miss| DB["Primary Database"]
  DB -.->|3. Return row| App
  App -.->|4. Populate + TTL| Cache`,
      contentMd: `### 1. What It Is & How It Works
**Caching** stores copies of frequently read or expensive-to-compute data in fast memory (RAM, Redis, or CDN edge nodes) so requests resolve in **~1ms** instead of repeatedly hitting disk or recomputing:
- **Cache-Aside (Lazy Loading):** App checks cache → on miss, reads DB and stores the result with a TTL. Most common default.
- **Write-Through / Write-Back:** Write-through updates cache + DB together (fresh, slower writes); write-back buffers writes in cache and flushes asynchronously (fast writes, crash-risk).
- **Eviction Policies:** When RAM fills up, **LRU** evicts the least-recently-used key; **LFU** evicts the least-frequently-used key.

### 2. Real Problems & How to Solve Them
- **Problem: High read latency & DB CPU pinned at 100% on popular pages** → Every page load re-queries the same read-heavy data. **Fix:** Add **Cache-Aside** in Redis (or CDN edge cache) with a sensible TTL.
- **Problem: Users still see old data right after editing/saving** → Stale cache entry wasn't invalidated. **Fix:** Explicitly delete/revalidate the cache key on every write (\`redis.del(key)\` or Next.js \`revalidatePath\`).
- **Problem: DB crashes every time a hot cache key expires (Cache Stampede)** → Thousands of concurrent misses hit the DB simultaneously. **Fix:** Add **TTL jitter** (\`60s + random(0..15s)\`) and **request coalescing (singleflight)** so only 1 request recomputes.

### How to Implement Cache-Aside in Your Project
\`\`\`ts
async function getUserProfile(userId: string) {
  const key = \`profile:\${userId}\`;
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached); // 1. Cache Hit (~1ms)

  const row = await db.user.findUnique({ where: { id: userId } }); // 2. Cache Miss
  const ttlWithJitter = 300 + Math.floor(Math.random() * 30);      // 3. Prevent stampede
  await redis.set(key, JSON.stringify(row), { ex: ttlWithJitter });
  return row;
}

// Always invalidate on write so users never see stale updates:
async function updateUserProfile(userId: string, data: ProfileInput) {
  await db.user.update({ where: { id: userId }, data });
  await redis.del(\`profile:\${userId}\`);
}
\`\`\``,
    },
    exercise: {
      slug: "a4-cache-stampede",
      title: "Preventing a Cache Stampede",
      kind: "concept",
      promptMd:
        "Your homepage hero feed is cached in Redis with a 60-second TTL. Every minute on the exact second it expires, database CPU spikes to 100% and requests time out.",
      payload: {
        kind: "concept",
        question: "Which technique directly prevents thousands of concurrent misses from hitting the database on expiration?",
        options: [
          { id: "a", label: "Decrease the TTL from 60 seconds to 5 seconds" },
          { id: "b", label: "Request coalescing (singleflight / mutex lock) + jittered TTL / background refresh" },
          { id: "c", label: "Switch from LRU eviction to FIFO eviction" },
          { id: "d", label: "Disable caching on the homepage" },
        ],
        correctOptionId: "b",
        explanation:
          "Request coalescing (singleflight) lets only one request recompute the expired key from the DB while concurrent callers wait for that single result, and jittered TTLs prevent synchronized expiration waves.",
      },
      referenceMd:
        "**Hands-on next step:** Implement the underlying eviction structures yourself in **LLD B6: LRU Cache** and **LFU Cache**.",
    },
  },
  {
    slug: "a5-databases-and-indexing",
    track: "fundamentals",
    code: "A5",
    name: "Databases & Indexing",
    description:
      "Choose between SQL and NoSQL with real criteria, design composite indexes, and understand ACID vs. BASE guarantees.",
    coreTradeoff: "Schema flexibility & horizontal write scale (NoSQL) vs. relational integrity & ad-hoc queries (SQL)",
    invariaNote:
      "Invaria uses relational SQLite/Turso via Prisma with targeted composite indexes like `@@index([userId, status])` and `@@index([patternId, orderInPattern])` so dashboard and pattern queries stay fast without full-table scans.",
    orderIndex: 5,
    lesson: {
      slug: "a5-databases-and-indexing-lesson",
      title: "SQL vs. NoSQL & How Indexes Work",
      diagramMermaid: `flowchart TD
  Need["Workload Requirements"] --> Q1{"Need ACID transactions & complex joins?"}
  Q1 -->|Yes| SQL["Relational SQL (PostgreSQL / MySQL)"]
  Q1 -->|No| Q2{"Access pattern?"}
  Q2 -->|Key-Value / Ultra-low latency| KV["Redis / DynamoDB"]
  Q2 -->|Flexible JSON docs| Doc["MongoDB"]
  Q2 -->|Massive time-series / write-heavy| Wide["Cassandra / ScyllaDB"]`,
      contentMd: `### 1. What It Is & How It Works
Choosing the right database and indexing strategy determines whether your queries run in **2ms** or **10 seconds**:
- **SQL (PostgreSQL, MySQL):** Structured schemas, joins, and strict **ACID** transactions — best default for 90% of apps.
- **NoSQL (Redis, DynamoDB, MongoDB, Cassandra):** Optimized for specific access patterns (sub-ms KV, flexible documents, or massive horizontal write scale).
- **B+ Tree Indexes:** Sorted auxiliary data structures that turn O(N) full-table scans into O(log N) lookups, governed by the **Leftmost Prefix Rule**.

### 2. Real Problems & How to Solve Them
- **Problem: Query takes 3+ seconds as your table grows past 100k rows** → Missing index causes a full-table scan (O(N)). **Fix:** Run \`EXPLAIN ANALYZE\` and add a **composite B-Tree index** matching your \`WHERE\` + \`ORDER BY\` columns.
- **Problem: Adding 15 indexes made inserts/updates super slow** → Every write must update every index. **Fix:** Keep only indexes used by real queries and rely on the **Leftmost Prefix Rule** (an index on \`(userId, createdAt)\` already covers \`WHERE userId = ?\`).
- **Problem: Slow pagination on page 500 (\`OFFSET 10000\`)** → DB scans and discards 10,000 rows. **Fix:** Switch to **cursor-based pagination** (\`WHERE createdAt < lastCursor ORDER BY createdAt DESC LIMIT 20\`).

### How to Implement in Your Project (SQL Indexing & Cursor Pagination)
\`\`\`sql
-- Put equality (=) columns first, range/sort (>, ORDER BY) columns last:
CREATE INDEX idx_attempts_user_created
  ON attempts (user_id, created_at DESC);

-- Fast O(log N) cursor pagination (never slows down on deep pages):
SELECT id, status, created_at
FROM attempts
WHERE user_id = $1 AND created_at < $2
ORDER BY created_at DESC
LIMIT 20;
\`\`\``,
    },
    exercise: {
      slug: "a5-composite-index",
      title: "Composite Index Leftmost Prefix",
      kind: "concept",
      promptMd:
        "An `Attempts` table has a composite B-Tree index on `(userId, problemId, createdAt)` and 50 million rows.",
      payload: {
        kind: "concept",
        question: "Which query will NOT be able to efficiently use this composite index?",
        options: [
          { id: "a", label: "WHERE userId = 'u1'" },
          { id: "b", label: "WHERE userId = 'u1' AND problemId = 'p1' ORDER BY createdAt DESC" },
          { id: "c", label: "WHERE createdAt > '2026-01-01' (without filtering on userId)" },
          { id: "d", label: "WHERE userId = 'u1' AND problemId = 'p1'" },
        ],
        correctOptionId: "c",
        explanation:
          "Because of the Leftmost Prefix Rule, a B-Tree index sorted by `(userId, problemId, createdAt)` cannot seek directly to `createdAt` without knowing the leading `userId` key.",
      },
      referenceMd:
        "**Index Rule of Thumb:** Put equality columns (`=`) first (highest selectivity first) and range/sort columns (`>`, `ORDER BY`) last in a composite B-Tree index.",
    },
  },
  {
    slug: "a6-replication-and-partitioning",
    track: "fundamentals",
    code: "A6",
    name: "Replication & Partitioning",
    description:
      "Scale reads with leader-follower replication and scale writes/storage with sharding and consistent hashing.",
    coreTradeoff: "Write throughput & storage scale vs. cross-shard query complexity and replication lag",
    invariaNote:
      "Turso (libSQL) uses primary-replica replication at the edge so reads can be served close to users while writes go to the primary.",
    orderIndex: 6,
    lesson: {
      slug: "a6-replication-and-partitioning-lesson",
      title: "Replication, Sharding & Consistent Hashing",
      diagramMermaid: `flowchart LR
  App["App Tier"] -->|Writes| Primary["Primary / Leader DB"]
  Primary -->|Async WAL Stream| R1["Read Replica 1"]
  Primary -->|Async WAL Stream| R2["Read Replica 2"]
  App -->|Reads| R1
  App -->|Reads| R2`,
      contentMd: `### 1. What It Is & How It Works
When one database node hits CPU, IOPS, or storage limits, you scale it in two distinct ways:
- **Replication (Copies of the same data):** A **Primary/Leader** accepts writes and streams changes to **Read Replicas/Followers**, multiplying read throughput and providing failover.
- **Sharding / Partitioning (Splitting data across nodes):** Rows are divided horizontally across independent shards using a **shard key** (e.g., \`userId\` or \`channelId\`).
- **Consistent Hashing:** Places shards and keys on a circular hash ring with **virtual nodes** so adding or removing a shard only relocates \`~1/N\` of keys instead of reshuffling everything.

### 2. Real Problems & How to Solve Them
- **Problem: Read-heavy traffic saturates your primary database** → Reads compete with writes for CPU/IOPS. **Fix:** Add **Read Replicas** (Leader–Follower) and route analytics/feed reads to replicas.
- **Problem: User creates a post, refreshes, and it disappears for 2 seconds** → **Replication lag** on a read replica. **Fix:** Use **read-your-own-writes** routing (route that user's reads to the primary for 5 seconds after they write).
- **Problem: Single database exceeds disk/write limits** → **Fix:** Horizontally **shard** by an access-aligned shard key (e.g., \`channelId\` or \`userId\`) using **Consistent Hashing** with virtual nodes so adding shards only moves \`~1/N\` of keys.

### How to Implement Read/Write Splitting in Your Project
\`\`\`ts
async function getPost(postId: string, justWrote: boolean) {
  // Route recent writers to primary to guarantee read-your-own-writes
  const client = justWrote ? primaryDb : readReplicaDb;
  return client.post.findUnique({ where: { id: postId } });
}
\`\`\``,
    },
    exercise: {
      slug: "a6-shard-key-choice",
      title: "Choosing a Shard Key for a Chat App",
      kind: "scenario",
      promptMd:
        "You are sharding a `Messages` table storing 50 billion chat messages. Most queries fetch the latest 50 messages for a given `channelId`.",
      payload: {
        kind: "scenario",
        question: "Which shard key avoids scatter-gather queries when loading a chat channel?",
        options: [
          {
            id: "channel_id",
            label: "Shard by `channelId` (with virtual-node consistent hashing)",
            rationale: "Keeps all messages for a channel on a single shard so loading chat history is a single-shard query.",
          },
          {
            id: "message_id",
            label: "Shard by random `messageId`",
            rationale: "Spreads writes evenly, but loading one channel requires querying EVERY shard (scatter-gather).",
          },
          {
            id: "timestamp",
            label: "Shard by `createdAt` date",
            rationale: "Creates a severe write hotspot on today's shard.",
          },
        ],
        recommendedOptionId: "channel_id",
        minJustificationChars: 20,
      },
      referenceMd:
        "**Recommended:** Shard by **`channelId`**. Loading a channel's messages hits a single shard cleanly. For ultra-large public channels (hot shards), sub-partition by `(channelId, timeBucket)`.",
    },
  },
  {
    slug: "a7-consistency-and-cap",
    track: "fundamentals",
    code: "A7",
    name: "Consistency & CAP Theorem",
    description:
      "Reason clearly about network partitions, CP vs. AP trade-offs, PACELC, and quorum reads/writes (W + R > N).",
    coreTradeoff: "Strong consistency (linearizability) vs. high availability and low latency",
    invariaNote:
      "Invaria's curriculum catalog tolerates up to 5 minutes of eventual consistency (`revalidate: 300`), while user submission status demands immediate consistency (`revalidatePath` + `router.refresh()`).",
    orderIndex: 7,
    lesson: {
      slug: "a7-consistency-and-cap-lesson",
      title: "CAP, PACELC & Quorums",
      diagramMermaid: `flowchart TD
  Partition["Network Partition Occurs"] --> CP["CP System: Reject writes on minority side (Strong Consistency)"]
  Partition --> AP["AP System: Accept writes on both sides (High Availability + Reconciliation)"]`,
      contentMd: `### 1. What It Is & How It Works
In any multi-node distributed datastore, network links eventually fail (**P**artition). When nodes cannot talk to each other, **CAP** forces a choice:
- **CP (Consistency over Availability):** Reject writes on the minority side so no client ever reads stale or conflicting state (ledgers, locks, seat bookings).
- **AP (Availability over Consistency):** Keep accepting reads and writes on both sides and reconcile conflicts later (feeds, carts, DNS).
- **PACELC & Quorums:** Even without partitions, synchronous replication trades **Latency vs. Consistency**. With \`N\` replicas, choosing write quorum \`W\` and read quorum \`R\` such that **\`W + R > N\`** guarantees reads overlap with the latest write.

### 2. Real Problems & How to Solve Them
- **Problem: Global multi-region writes take 300ms+** → Synchronous cross-continent replication pays full network RTT on every write (PACELC). **Fix:** Keep strongly consistent writes (CP) only for critical state (payments, inventory) and allow asynchronous/eventual consistency (AP) for likes, views, and feeds.
- **Problem: Split-brain writes overwrite each other during a network blip** → Both sides accepted writes independently. **Fix:** Require a **quorum** (\`W + R > N\`, e.g., \`N=3, W=2, R=2\`) so the minority partition cannot accept conflicting writes.

### How to Apply This in Your Project
Decide consistency **per feature**, not once for the whole app:
- **Strong Consistency (CP):** Auth tokens, account balances, seat reservations, submission grading → read/write primary DB.
- **Eventual Consistency (AP):** View counters, search index sync, curriculum catalog cache → cache with TTL or async queue.`,
    },
    exercise: {
      slug: "a7-quorum-math",
      title: "Quorum Overlap Check",
      kind: "concept",
      promptMd:
        "A distributed key-value store replicates every key across **N = 5** nodes.",
      payload: {
        kind: "concept",
        question: "If writes require W = 3 acknowledgments, what is the minimum read quorum R needed to guarantee overlap with the latest write (W + R > N)?",
        options: [
          { id: "a", label: "R = 1" },
          { id: "b", label: "R = 2" },
          { id: "c", label: "R = 3" },
          { id: "d", label: "R = 5" },
        ],
        correctOptionId: "c",
        explanation:
          "W + R > N requires 3 + R > 5, so R must be at least 3. With W=3, R=3, any 3 nodes read must share at least 1 node with the 3 nodes written.",
      },
      referenceMd:
        "**Quorum Intuition:** `W + R > N` ensures the read set and write set intersect by at least one replica. Tuning `W=1, R=N` optimizes for fast writes; `W=N, R=1` optimizes for fast reads.",
    },
  },
  {
    slug: "a8-async-processing-and-queues",
    track: "fundamentals",
    code: "A8",
    name: "Async Processing & Message Queues",
    description:
      "Decouple slow or spiky work with message queues, pub/sub topics, at-least-once delivery, idempotent consumers, and DLQs.",
    coreTradeoff: "Immediate synchronous feedback vs. burst absorption and fault isolation",
    invariaNote:
      "Invaria's runner uses an in-process bounded queue (`withExecutionLock`, max 8 pending) to absorb bursts without OOM-ing Render. At larger scale (Case Study C10), that in-process queue graduates into a durable Redis/SQS/Kafka job queue feeding worker pools.",
    orderIndex: 8,
    lesson: {
      slug: "a8-async-processing-and-queues-lesson",
      title: "Queues, Pub/Sub & Delivery Guarantees",
      diagramMermaid: `flowchart LR
  Producer["API Server"] -->|Enqueue Event| Queue["Message Queue / Kafka"]
  Queue --> W1["Worker 1"]
  Queue --> W2["Worker 2"]
  W1 -.->|After N Retries| DLQ["Dead Letter Queue"]`,
      contentMd: `### 1. What It Is & How It Works
**Message Queues & Pub/Sub Brokers** (SQS, RabbitMQ, Kafka, BullMQ) decouple producers from consumers so slow or spiky work happens asynchronously in the background:
- **Point-to-Point Queue:** Each message is processed by one worker — ideal for job distribution (emails, video transcoding, code execution).
- **Pub/Sub Topics:** One event fans out to multiple independent consumer groups (billing, analytics, notifications).
- **Delivery Guarantees:** Production queues default to **At-Least-Once** delivery (never loses jobs, may deliver duplicates), paired with **idempotent consumers** and a **Dead-Letter Queue (DLQ)** for poison messages.

### 2. Real Problems & How to Solve Them
- **Problem: Checkout API times out because sending email / PDF / webhooks takes 6 seconds** → Slow side effects are blocking the HTTP response. **Fix:** Return \`202 Accepted\` immediately after writing the order and push a job to a **Message Queue** (SQS / BullMQ / Kafka) for background workers.
- **Problem: One broken message crashes your worker in an infinite retry loop** → Poison pill message. **Fix:** Configure \`maxRetries\` + a **Dead-Letter Queue (DLQ)** with alerting.
- **Problem: Worker sends the same email twice after a restart** → At-least-once delivery retried an unacknowledged job. **Fix:** Deduplicate by persisting \`eventId\` with a unique constraint in the DB.

### How to Implement an Idempotent Queue Consumer in Your Project
\`\`\`ts
async function handleOrderEmailJob(event: { eventId: string; orderId: string }) {
  // Unique constraint on processed_events(event_id) makes retries safe
  const inserted = await db.processedEvent.createMany({
    data: [{ eventId: event.eventId }],
    skipDuplicates: true,
  });
  if (inserted.count === 0) return; // Already processed — safe no-op

  await sendOrderReceiptEmail(event.orderId);
}
\`\`\``,
    },
    exercise: {
      slug: "a8-duplicate-delivery",
      title: "Handling Duplicate Queue Deliveries",
      kind: "concept",
      promptMd:
        "Your payment-receipt worker consumes from an SQS queue with at-least-once delivery. Occasionally a worker processes a job and crashes right before acknowledging it, so SQS delivers the same message again.",
      payload: {
        kind: "concept",
        question: "What is the standard production pattern to prevent sending duplicate receipts or double-charging?",
        options: [
          { id: "a", label: "Disable retries on the queue" },
          { id: "b", label: "Make the consumer idempotent using a unique event/idempotency key persisted in the DB" },
          { id: "c", label: "Increase the number of worker instances" },
          { id: "d", label: "Switch from JSON to XML payloads" },
        ],
        correctOptionId: "b",
        explanation:
          "Under at-least-once delivery, duplicates are inevitable. Persisting a processed `eventId` / idempotency key (with a DB unique constraint) makes repeated processing a safe no-op.",
      },
      referenceMd:
        "**Core Rule:** In distributed systems, true network-level exactly-once is practically impossible; always build **at-least-once delivery + idempotent consumers**.",
    },
  },
  {
    slug: "a9-reliability-and-rate-limiting",
    track: "fundamentals",
    code: "A9",
    name: "Reliability & Rate Limiting",
    description:
      "Protect services from overload and cascading failures using timeouts, retries with jitter, circuit breakers, and rate limiters.",
    coreTradeoff: "Resilience and overload protection vs. added latency and complexity",
    invariaNote:
      "Invaria combines three real reliability mechanisms: middleware + per-route rate limiting (`src/lib/rate-limit.ts`), bounded backoff retries on Render 502/503/504 (`src/lib/runner/remote.ts`), and HTTP 429 load shedding when the runner queue is full.",
    linkedLldSlug: "lld-rate-limiter",
    orderIndex: 9,
    lesson: {
      slug: "a9-reliability-and-rate-limiting-lesson",
      title: "Backoff, Circuit Breakers & Rate Limiting",
      diagramMermaid: `flowchart LR
  Req["Incoming Request"] --> RL["Rate Limiter (429 if over limit)"]
  RL --> CB["Circuit Breaker"]
  CB -->|Closed| Svc["Downstream Service"]
  CB -.->|Open: Fast Fail| Fallback["Cached / Graceful Fallback"]`,
      contentMd: `### 1. What It Is & How It Works
Production reliability patterns stop localized failures or traffic spikes from taking down your entire platform:
- **Timeouts & Retries with Jitter:** Every network call must have a strict timeout; retries use exponential backoff plus randomness so clients don't hammer a recovering service simultaneously.
- **Circuit Breakers:** Automatically trip **Open** when downstream error rates spike, failing fast until a cooldown probe succeeds.
- **Rate Limiting (Token Bucket / Sliding Window):** Caps per-user or per-IP throughput and sheds excess load early with **HTTP 429**.

### 2. Real Problems & How to Solve Them
- **Problem: Downstream service blips and triggers cascading 502s across your whole app** → Missing timeouts + aggressive fixed retries create a **retry storm**. **Fix:** Add strict per-call timeouts, **exponential backoff + randomized jitter**, and a **circuit breaker** that fails fast while downstream recovers.
- **Problem: One abusive client or bot drains your AI/compute budget** → Unbounded endpoint access. **Fix:** Add **per-user & per-IP rate limiting** (Token Bucket or Sliding Window) returning **HTTP 429** with \`Retry-After\`.

### How to Implement Backoff with Jitter in Your Project
\`\`\`ts
async function fetchWithRetry(url: string, init: RequestInit, maxRetries = 3) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(8_000) });
    if (res.ok || ![502, 503, 504].includes(res.status) || attempt === maxRetries) {
      return res;
    }
    const baseMs = 500 * Math.pow(2, attempt);
    const jitterMs = Math.floor(Math.random() * 400);
    await new Promise((r) => setTimeout(r, baseMs + jitterMs));
  }
  throw new Error("Exhausted retries");
}
\`\`\``,
    },
    exercise: {
      slug: "a9-retry-storm",
      title: "Stopping a Retry Storm",
      kind: "concept",
      promptMd:
        "A downstream database blips for 2 seconds. Immediately afterward, 50,000 clients retry every 1.0 second in exact lockstep, keeping the recovered database pinned at 100% CPU.",
      payload: {
        kind: "concept",
        question: "Which client-side retry policy prevents synchronized retry storms?",
        options: [
          { id: "a", label: "Fixed 1-second retry interval with unlimited attempts" },
          { id: "b", label: "Exponential backoff with randomized jitter and a strict retry budget / cap" },
          { id: "c", label: "Immediate retry in a tight loop with 0ms delay" },
          { id: "d", label: "Removing timeouts so connections stay open forever" },
        ],
        correctOptionId: "b",
        explanation:
          "Exponential backoff slows down retries as failures persist, jitter spreads clients out in time instead of hitting in synchronized waves, and a retry cap prevents infinite amplification.",
      },
      referenceMd:
        "**Hands-on next step:** Build both **LLD B8: Token Bucket Rate Limiter** and the **Sliding Window Rate Limiter Mini-Build** in `/projects`.",
    },
  },
  {
    slug: "a10-observability-and-security",
    track: "fundamentals",
    code: "A10",
    name: "Observability & Security Basics",
    description:
      "Diagnose production systems with logs, metrics, and traces, and secure APIs with AuthN, AuthZ, and timing-safe secret checks.",
    coreTradeoff: "Deep runtime visibility & defense-in-depth vs. telemetry storage cost and latency overhead",
    invariaNote:
      "Invaria protects its internal Render runner endpoint with SHA-256 + `timingSafeEqual` secret verification (`src/app/api/runner/execute/route.ts`), Clerk middleware auth, and AI output secret redaction (`src/lib/ai/guardrails.ts`).",
    orderIndex: 10,
    lesson: {
      slug: "a10-observability-and-security-lesson",
      title: "Three Pillars of Observability & API Security",
      diagramMermaid: `flowchart LR
  App["Service"] --> Logs["Structured Logs (Why it failed)"]
  App --> Metrics["Metrics: p50/p95/p99, Error Rate (What is failing)"]
  App --> Traces["Distributed Traces: Trace-ID (Where latency went)"]`,
      contentMd: `### 1. What It Is & How It Works
**Observability** lets you answer *"what is broken and why?"* in production without guessing, while **API Security** enforces strict trust boundaries on every request:
- **Metrics (Golden Signals):** Track Latency (**p50/p95/p99**), Traffic (QPS), Errors (5xx rate), and Saturation (CPU/RAM/queue depth).
- **Structured Logs & Distributed Tracing:** JSON logs with \`requestId\` and propagated \`traceId\` pinpoint which service hop caused a slowdown.
- **AuthN vs. AuthZ:** Authentication verifies identity (JWT/session); Authorization verifies resource ownership on every read and write.

### 2. Real Problems & How to Solve Them
- **Problem: Users complain the app feels slow, but your average latency says 25ms** → Averages hide tail spikes. **Fix:** Track **p95 and p99 latency** alongside **error rate** and **queue depth**, and attach a \`requestId\` / \`traceId\` to every log line.
- **Problem: IDOR vulnerability lets User A edit User B's data by changing an ID in the URL** → Checked AuthN (logged in) but forgot AuthZ (ownership). **Fix:** Always scope every DB query with \`where: { id, userId }\` from the verified session.

### How to Implement Safe AuthZ & Structured Logging in Your Project
\`\`\`ts
// 1. Always derive userId from server session (never trust request body)
const userId = await getAuthenticatedUserId();
if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

// 2. Scope DB mutation by BOTH resource id and userId
await db.note.updateMany({ where: { id: noteId, userId }, data: { content } });

// 3. Log structured JSON with requestId — NEVER log tokens, passwords, or keys
console.info(JSON.stringify({ event: "note_updated", requestId, durationMs }));
\`\`\``,
    },
    exercise: {
      slug: "a10-p99-vs-average",
      title: "Why Tail Latency (p99) Matters",
      kind: "concept",
      promptMd:
        "A checkout page makes 10 parallel microservice calls. Each service reports an average latency of 20ms, yet 10% of users wait over 2 seconds to check out.",
      payload: {
        kind: "concept",
        question: "Which metric immediately reveals this hidden slowness?",
        options: [
          { id: "a", label: "Mean (average) latency across all requests" },
          { id: "b", label: "Tail latency percentiles (p95 / p99) plus distributed traces across the 10 calls" },
          { id: "c", label: "Total lines of code deployed" },
          { id: "d", label: "Daily active user count" },
        ],
        correctOptionId: "b",
        explanation:
          "Averages hide slow outliers. When a page fans out to 10 services, the user waits for the slowest call — even a 1% slow rate per service affects ~10% of user requests (`1 - 0.99^10`).",
      },
      referenceMd:
        "**Interview Tip:** Always state SLA targets in **p95 or p99 latency** (e.g., `p99 < 200ms`), never averages.",
    },
  },
  {
    slug: "a11-storage-and-search-internals",
    track: "fundamentals",
    code: "A11",
    name: "Storage & Search Internals",
    description:
      "Understand why B-Trees, LSM-Trees, WAL, Bloom filters, inverted indexes, and CDC behave differently under read vs. write workloads.",
    coreTradeoff: "Write throughput (LSM-Trees) vs. predictable read latency and low read amplification (B-Trees)",
    invariaNote:
      "SQLite/Turso uses a B-Tree storage engine with Write-Ahead Logging (WAL) mode, enabling concurrent readers while writes append sequentially to the WAL before checkpointing.",
    orderIndex: 11,
    lesson: {
      slug: "a11-storage-and-search-internals-lesson",
      title: "B-Trees, LSM-Trees, WAL & Inverted Indexes",
      diagramMermaid: `flowchart LR
  Write["Incoming Write"] --> WAL["1. Append-Only WAL (Durability)"]
  Write --> Mem["2. In-Memory MemTable (Sorted)"]
  Mem -->|Flush| SST["3. Immutable SSTables + Bloom Filters"]
  SST -->|Background| Compact["Compaction"]`,
      contentMd: `### 1. What It Is & How It Works
Understanding how databases store bytes on disk explains **why** Postgres, Cassandra, and Elasticsearch excel at completely different workloads:
- **B-Trees (Postgres, MySQL, SQLite):** Update fixed-size disk pages in place — fast, predictable reads (3–4 disk hops) backed by a **Write-Ahead Log (WAL)** for crash durability.
- **LSM-Trees (Cassandra, RocksDB):** Append writes sequentially to WAL + in-memory **MemTable**, then flush sorted immutable **SSTables** — huge write throughput, paired with **Bloom Filters** to skip missing keys in O(1).
- **Inverted Indexes & CDC:** Map \`word -> [docIds]\` for full-text search, kept in sync via **Change Data Capture (CDC)** reading the database WAL.

### 2. Real Problems & How to Solve Them
- **Problem: High-volume analytics/IoT writes choke your relational DB** → Random B-Tree page updates saturate disk IOPS. **Fix:** Move append-heavy telemetry/logs to an **LSM-Tree** store (Cassandra, RocksDB, ClickHouse) that converts writes into sequential appends.
- **Problem: \`LIKE '%keyword%'\` full-text search takes 5+ seconds** → Leading wildcard cannot use a B-Tree index. **Fix:** Use an **Inverted Index** (PostgreSQL \`tsvector\` + GIN index for medium scale, or Elasticsearch/Meilisearch synced via **CDC** at large scale).
- **Problem: Thousands of lookups for non-existent keys hammer disk** → **Fix:** Put a **Bloom filter** in memory to reject missing keys in O(1) before touching disk.

### How to Implement Fast Full-Text Search in Postgres (No Extra Infra Needed)
\`\`\`sql
-- Add a generated tsvector column + GIN inverted index right in PostgreSQL:
ALTER TABLE articles
  ADD COLUMN search_vec tsvector
  GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || body)) STORED;

CREATE INDEX idx_articles_search ON articles USING GIN (search_vec);

-- Sub-10ms full-text search:
SELECT id, title FROM articles
WHERE search_vec @@ plainto_tsquery('english', 'load balancing');
\`\`\``,
    },
    exercise: {
      slug: "a11-lsm-vs-btree",
      title: "Choosing Storage Engine & Search Sync",
      kind: "scenario",
      promptMd:
        "You are ingesting 150,000 IoT sensor metrics per second (95% writes, 5% range reads by device + time).",
      payload: {
        kind: "scenario",
        question: "Which storage architecture is best suited for this write-heavy ingestion workload?",
        options: [
          {
            id: "lsm",
            label: "LSM-Tree wide-column / time-series store (e.g. Cassandra / ScyllaDB / Timescale) with Bloom filters",
            rationale: "Sequential WAL + MemTable appends absorb massive write QPS without random B-Tree page-split overhead.",
          },
          {
            id: "single_btree",
            label: "Single unsharded relational DB with 8 secondary B-Tree indexes",
            rationale: "Every write triggers random I/O across 8 B-Trees and saturates disk IOPS quickly.",
          },
          {
            id: "object_store",
            label: "Overwrite a single JSON file in S3 on every event",
            rationale: "Object stores do not support high-QPS in-place updates.",
          },
        ],
        recommendedOptionId: "lsm",
        minJustificationChars: 20,
      },
      referenceMd:
        "**Recommended:** An **LSM-Tree** engine (like Cassandra/ScyllaDB or RocksDB-backed time-series stores) turns random writes into sequential disk appends, sustaining massive write throughput while Bloom filters keep point lookups fast.",
    },
  },
  {
    slug: "a12-locking-idempotency-transactions",
    track: "fundamentals",
    code: "A12",
    name: "Locking, Idempotency & Transactions",
    description:
      "Prevent double-booking and double-charging using optimistic vs. pessimistic locks, distributed locks, idempotency keys, and Saga/Outbox.",
    coreTradeoff: "Strict concurrency safety (zero double-writes) vs. lock contention and throughput",
    invariaNote:
      "Invaria's database enforces uniqueness at the storage layer with composite unique constraints (`@@unique([userId, problemId])`, `@@id([userId, date])`) and atomic `upsert` + `{ increment: 1 }` operations so concurrent requests never create duplicate progress rows.",
    orderIndex: 12,
    lesson: {
      slug: "a12-locking-idempotency-transactions-lesson",
      title: "Locks, Idempotency Keys & Distributed Transactions",
      diagramMermaid: `flowchart LR
  Client["Client (Idempotency-Key: abc)"] --> API["Order API"]
  API -->|Single ACID Tx| DB["Orders Table + Outbox Table"]
  DB -->|Relay / CDC| MQ["Message Broker"]
  MQ --> Pay["Payment Service"]`,
      contentMd: `### 1. What It Is & How It Works
When multiple users or retried requests mutate the same resource simultaneously, **concurrency control** prevents corrupted state, double-bookings, and double-charges:
- **Pessimistic vs. Optimistic Locking:** Pessimistic locking (\`SELECT ... FOR UPDATE\`) blocks other writers upfront (best for high contention); optimistic locking checks a \`version\` column on \`UPDATE\` (higher throughput under low contention).
- **Idempotency Keys:** Client sends a unique UUID per action so network retries return the original result without re-executing the charge or mutation.
- **Transactional Outbox & Saga:** Write business state + outbox event in one local ACID transaction, and coordinate multi-service workflows with compensating rollback steps.

### 2. Real Problems & How to Solve Them
- **Problem: Two users book the exact same last seat / buy the last item in stock (Race Condition)** → App did \`SELECT\` then \`UPDATE\` without atomic locking. **Fix:** Use **Optimistic Locking** (\`WHERE version = currentVersion\`) or **Pessimistic Locking** (\`SELECT ... FOR UPDATE\`) inside a DB transaction.
- **Problem: User clicks "Pay" twice on slow Wi-Fi and gets double-charged** → Retried POST created two charges. **Fix:** Require an **Idempotency-Key** header stored with a DB unique constraint and return the saved result on retry.
- **Problem: DB saved the order, then app crashed before publishing to Kafka** → Classic dual-write bug. **Fix:** Use the **Transactional Outbox** pattern (insert order + outbox event in the same local ACID transaction).

### How to Implement Optimistic Locking & Idempotency in Your Project
\`\`\`sql
-- Optimistic lock: only ONE concurrent request can match version = $2
UPDATE seats
SET status = 'BOOKED', user_id = $1, version = version + 1
WHERE id = $3 AND status = 'AVAILABLE' AND version = $2;
-- Check affected row count: if 0 rows updated, return 409 Conflict!
\`\`\``,
    },
    exercise: {
      slug: "a12-double-booking",
      title: "Preventing Seat Double-Booking",
      kind: "scenario",
      promptMd:
        "Two users click 'Confirm Seat A12' on a movie booking app at the exact same millisecond. Both requests read `seat.status == 'AVAILABLE'` in application memory before either writes back.",
      payload: {
        kind: "scenario",
        question: "Which mechanism reliably guarantees only ONE user books Seat A12?",
        options: [
          {
            id: "db_lock",
            label: "Database-level optimistic locking (`WHERE status = 'AVAILABLE' AND version = v`) or pessimistic `SELECT FOR UPDATE` + unique active booking constraint",
            rationale: "Atomic database-enforced concurrency control guarantees at most one transaction transitions the seat from AVAILABLE to HELD/BOOKED.",
          },
          {
            id: "app_if",
            label: "Add an extra `if (seat.status === 'AVAILABLE')` check in Node.js",
            rationale: "Application-level check-then-act still suffers from the exact same TOCTOU race condition across requests/servers.",
          },
          {
            id: "client_disable",
            label: "Disable the Confirm button in React after click",
            rationale: "Only prevents one user double-clicking; does nothing when two different users click simultaneously.",
          },
        ],
        recommendedOptionId: "db_lock",
        minJustificationChars: 20,
      },
      referenceMd:
        "**Recommended:** Enforce the invariant **atomically in the database** via optimistic locking (`UPDATE seats SET status='HELD', version=version+1 WHERE id=? AND status='AVAILABLE' AND version=?`) or pessimistic row locking (`SELECT ... FOR UPDATE`), paired with a TTL-based seat hold expiry.",
    },
  },
  {
    slug: "a13-microservices-api-gateway-storage",
    track: "fundamentals",
    code: "A13",
    name: "Microservices, API Gateway & Object Storage (S3)",
    description:
      "Know when to stay a Modular Monolith vs. split into Microservices, how an API Gateway handles routing/auth/rate limiting, and why Object Storage (S3/R2) beats databases for files & media.",
    coreTradeoff:
      "Modular Monolith (simple deploys, ACID transactions, zero network hops) vs. Microservices (independent scaling & team autonomy, distributed failure & network complexity)",
    invariaNote:
      "Invaria is intentionally a Modular Monolith on Vercel with exactly ONE extracted service (the Render Docker code runner) — extracted only because untrusted code execution has completely different CPU, RAM, and security isolation needs.",
    orderIndex: 13,
    lesson: {
      slug: "a13-microservices-gateway-storage-lesson",
      title: "Monolith vs. Microservices, API Gateway & Object Storage",
      diagramMermaid: `flowchart LR
  Client["Web / Mobile Client"] --> GW["API Gateway (Auth, TLS, Rate Limit, Routing)"]
  GW -->|/orders| OrderSvc["Order Service"]
  GW -->|/users| UserSvc["User Service"]
  GW -->|/media| MediaSvc["Media Service (Pre-Signed URLs)"]
  Client -.->|Direct Upload/Download| S3[("Object Storage (S3 / R2) + CDN")]`,
      contentMd: `### 1. What It Is & How It Works
- **Modular Monolith vs. Microservices:**
  - Start with a **Modular Monolith** (clean module boundaries inside one repo/deployable) when your team is small (< 20–30 engineers). You get instant local debugging, zero network latency between modules, and real ACID DB transactions.
  - Extract a **Microservice** ONLY when a component has **genuinely different scaling, hardware, security, or deployment needs** (e.g., FFmpeg video transcoding, untrusted code execution, ML inference, or independent 50-engineer teams stepping on each other).
- **API Gateway (Single Front Door):** Sits in front of backend services and centralizes cross-cutting concerns once: **TLS termination, JWT/OAuth verification, rate limiting, request routing (\`/orders/* → OrderService\`), response aggregation (BFF), and observability headers**.
- **Object Storage (Amazon S3 / Cloudflare R2 / GCS) vs. Block & File Storage:**
  - **Object Storage (S3/R2):** Stores immutable blobs (images, PDFs, videos, backups) addressed by a flat key (\`avatars/u123.png\`) with **11 nines (99.999999999%) durability**, virtually unlimited scale, and ~$0.015–$0.023/GB/month. Always pair with **pre-signed URLs** + a **CDN**.
  - **Block Storage (AWS EBS):** Fast raw disk attached to a single VM/database.
  - **File Storage (NFS / EFS):** Shared hierarchical filesystem across servers.

### 2. Real Problems & How to Solve Them
- **Problem — Premature Microservices (Distributed Monolith):** A 4-person startup splits into 12 services that all call each other synchronously. Now a single feature requires 5 PRs and 1 slow service cascades timeouts across all 12. **Fix:** Keep tightly coupled domain logic in one Modular Monolith; split only on clear scaling/isolation boundaries, and communicate across services asynchronously via events where possible.
- **Problem — Storing Images/Videos as \`BYTEA\` Blobs Inside PostgreSQL:** Your DB balloons to 500 GB, backups take hours, and RAM buffer cache gets evicted by image bytes. **Fix:** Store only the **object key/URL** in Postgres and upload binary files directly from the browser to **S3/R2 via pre-signed URLs**.

### 3. How to Implement in Your Project (Pre-Signed S3 Upload + Clean API Gateway Proxy)
\`\`\`nginx
# API Gateway (Nginx) — centralized TLS, rate limit, and path routing
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=20r/s;

server {
  listen 443 ssl http2;
  location /api/orders/ {
    limit_req zone=api_limit burst=40 nodelay;
    proxy_pass http://order_service_upstream;
  }
  location /api/media/ {
    proxy_pass http://media_service_upstream; # Returns S3 pre-signed URLs, never proxies 500MB files!
  }
}
\`\`\``,
    },
    exercise: {
      slug: "a13-microservices-storage-check",
      title: "Architecture & Storage Trade-Off Check",
      kind: "scenario",
      promptMd:
        "A 6-engineer SaaS startup is building an e-commerce backend where users upload high-res product images (up to 15 MB each). A developer proposes splitting into 10 microservices on Day 1 and storing product images inside PostgreSQL `BYTEA` columns.",
      payload: {
        kind: "scenario",
        question: "What is the strongest engineering architecture for this team?",
        options: [
          {
            id: "a",
            label:
              "Start with a Modular Monolith behind an API Gateway, and upload images directly to Object Storage (S3/R2) via pre-signed URLs served through a CDN",
            rationale:
              "Avoids distributed-monolith overhead for a 6-person team while keeping PostgreSQL lean and serving media cheaply from S3 + CDN.",
          },
          {
            id: "b",
            label:
              "Split into 10 microservices immediately and store all 15 MB images in PostgreSQL BYTEA columns",
            rationale:
              "Combines premature operational complexity with DB bloat and expensive RAM/backup degradation.",
          },
          {
            id: "c",
            label:
              "Save uploaded images to the local disk of a single web server container",
            rationale:
              "Local container disks are ephemeral (lost on redeploy) and break horizontal scaling across multiple web instances.",
          },
        ],
        recommendedOptionId: "a",
        minJustificationChars: 20,
      },
      referenceMd:
        "**Recommended:** Keep the core app as a **Modular Monolith** until scaling or team boundaries demand extraction, and store binary media in **Object Storage (S3/R2)** with pre-signed uploads + CDN delivery — storing only the metadata/URL in PostgreSQL.",
    },
  },
];
