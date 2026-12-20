import type { HldExercisePayload } from "../src/types/design";

export interface HldCaseStudySeed {
  slug: string;
  code: string;
  name: string;
  description: string;
  coreTradeoff: string;
  invariaNote: string;
  orderIndex: number;
  exercise: {
    slug: string;
    title: string;
    promptMd: string;
    payload: HldExercisePayload;
    referenceMd: string;
    twinSlug: string;
  };
}

export const HLD_CASE_STUDIES: HldCaseStudySeed[] = [
  {
    slug: "c1-url-shortener",
    code: "C1",
    name: "URL Shortener (Bit.ly / TinyURL)",
    description:
      "Design a read-heavy URL shortening service handling 100M+ daily redirects with sub-20ms p99 latency, collision-free short codes, and click analytics.",
    coreTradeoff:
      "301 Permanent Redirect (CDN/browser-cached, lower server load) vs. 302 Temporary Redirect (hits origin, enables accurate click analytics)",
    invariaNote:
      "Just like a URL shortener's read-heavy catalog, Invaria caches immutable problem metadata (`unstable_cache`) while keeping per-user progress and analytics writes decoupled.",
    orderIndex: 1,
    exercise: {
      slug: "hld-url-shortener",
      title: "Design a Scalable URL Shortener",
      twinSlug: "hld-rate-limiter-service",
      promptMd:
        "Design a globally accessible **URL Shortener** (like Bit.ly or TinyURL) that converts long URLs into short aliases (e.g., `https://inv.to/aB3x9K`) and redirects users to the original URL with low latency.\n\nWork through all 9 sections of the design template — estimate QPS & 5-year storage, design the key generation strategy, define the database & caching layer, sketch your architecture diagram, and identify failure modes.",
      payload: {
        kind: "hld",
        scaleTargets: [
          "100M new URLs shortened per month (~40 write QPS avg, ~120 peak)",
          "100:1 read-to-write ratio (~4,000 read QPS avg, ~12,000 peak)",
          "p99 redirect latency < 20ms",
          "5-year retention (~6 billion URLs stored)",
        ],
        keyRequirements: [
          "Generate unique, non-predictable short codes (6–7 Base62 characters)",
          "Redirect `GET /:code` to the original URL",
          "Support optional custom aliases and expiration TTL",
          "Track basic click counts without slowing down redirects",
        ],
        prerequisites: [
          {
            code: "A2",
            slug: "a2-back-of-envelope-estimation",
            title: "Back-of-Envelope Estimation",
            why: "Size 6B rows (~3 TB), Redis 80/20 hot cache (~12 GB), and peak read QPS.",
          },
          {
            code: "A4",
            slug: "a4-caching-and-cdns",
            title: "Caching & CDNs",
            why: "Achieve <20ms redirects with Redis cache-aside, Bloom filters, and CDN edge rules.",
          },
          {
            code: "A6",
            slug: "a6-replication-and-partitioning",
            title: "Replication & Sharding",
            why: "Shard 6B short codes cleanly by hash(short_code) without hot partitions.",
          },
          {
            code: "A8",
            slug: "a8-async-processing-and-queues",
            title: "Async Processing & Queues",
            why: "Decouple click analytics writes from the redirect critical path.",
          },
        ],
        starterMermaid: `flowchart LR
  Client["Client / Browser"] --> LB["Load Balancer"]
  LB --> API["URL Service"]
  API --> Cache["Redis Cache"]
  API --> DB["Database"]`,
        referenceMermaid: `flowchart LR
  Client["Client / Browser"] --> CDN["Edge CDN / WAF"]
  CDN --> LB["L7 Load Balancer"]
  LB --> WriteAPI["Write Service"]
  LB --> ReadAPI["Redirect Service"]
  WriteAPI --> KGS["Range / Snowflake ID Gen"]
  WriteAPI --> DB[("Sharded DB (short_code)")]
  ReadAPI --> BF["Bloom Filter"]
  ReadAPI --> Redis[("Redis Cluster (LRU)")]
  Redis -->|Cache Miss| DB
  ReadAPI -.->|Async Event| Queue["Kafka / SQS"]
  Queue --> Worker["Analytics Worker"]
  Worker --> OLAP[("ClickHouse / Postgres Rollups")]`,
        studyGuideMd: `### 1. Step-by-Step Scale Math (Do This First)
- **Writes:** 100M URLs / month ÷ (30 × 86,400 s) ≈ **~38.5 write QPS** (plan for **~120 peak write QPS**).
- **Reads (100:1 ratio):** ~3,850 avg read QPS → **~12,000 peak read QPS**.
- **Storage (5 years):** 100M × 12 × 5 = **6 billion rows**. At ~500 bytes/row (short_code + long_url + timestamps + user_id), total storage = **~3 TB** (fits comfortably across 4–8 sharded Postgres/DynamoDB nodes).
- **Cache Memory (80/20 rule):** 20% of daily reads (~330M redirects/day → ~66M unique hot URLs × 500 B) ≈ **~33 GB** of RAM — easily fits in a small 3-node Redis cluster.
- **Key Space:** Base62 (\`0-9, a-z, A-Z\`) with **7 characters** gives \`62^7 = 3.52 trillion\` unique codes — enough for 2,900+ years at 100M/month.

### 2. API Contract & Database Schema
\`\`\`http
POST /api/v1/urls
Body: { "longUrl": "https://example.com/very/long/path", "customAlias"?: "launch", "expiresAt"?: "2027-01-01T00:00:00Z" }
Response 201: { "shortCode": "aB3x9Kq", "shortUrl": "https://inv.to/aB3x9Kq" }

GET /:shortCode
Response 302 Found (or 301 if analytics not required)
Location: https://example.com/very/long/path
\`\`\`

\`\`\`sql
CREATE TABLE short_urls (
  short_code   VARCHAR(16) PRIMARY KEY,
  long_url     TEXT NOT NULL,
  user_id      VARCHAR(64),
  expires_at   TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- No secondary index needed on long_url unless you deduplicate per user.
-- Shard key: HASH(short_code) for uniform distribution across shards.
\`\`\`

### 3. Two Critical Deep Dives
1. **Collision-Free Key Generation (Why NOT MD5/SHA256 truncation):**
   - Hashing \`longUrl\` and taking the first 7 chars causes birthday-paradox collisions; checking the DB on every write adds latency and race conditions.
   - **Better approach:** Allocate numeric ID ranges from a central coordinator (e.g., Postgres sequence / ZooKeeper / etcd gives each API server a block of 100,000 IDs like \`[100000..199999]\`). The API server increments in memory, optionally XOR-scrambles the ID with a secret Feistel permutation so codes aren't guessable, and encodes to **Base62**. Zero DB round-trips per ID, zero collisions.
2. **301 vs. 302 Redirect + Async Click Analytics:**
   - **301 Moved Permanently:** Browser caches the redirect forever. Great for origin cost, *terrible* for click analytics because subsequent clicks never hit your servers.
   - **302 Found:** Browser hits your server/edge every time, allowing accurate analytics and destination updates.
   - Never run \`UPDATE short_urls SET clicks = clicks + 1\` synchronously on \`GET /:code\` — that turns a read-heavy path into a write-lock bottleneck on viral links. Instead, fire-and-forget a lightweight event to Kafka/SQS and batch-flush click counts every 10–30 seconds.

### 4. Production Failure Modes & Mitigations
- **404 Cache Penetration (Bot scanning random codes):** Bots hit \`/aaaaaa\`, \`/aaaaab\` — every request misses Redis and hammers the DB. **Fix:** Put a **Bloom filter** (or negative cache \`code -> "NOT_FOUND"\` with a 60s TTL) in front of the DB.
- **Hot Key / Viral Link Stampede:** A celebrity posts one short link → 50,000 QPS on one Redis shard. **Fix:** Add an in-process **L1 LRU cache** (e.g., 10,000 hottest codes for 30s) inside each Redirect Service instance so viral links never even leave app memory.
- **Expired Links Accumulating:** Lazy delete on read (return 404/410 if \`now() > expires_at\`) + nightly background sweep job.

### 5. How to Implement This in Your Own Project
\`\`\`ts
// Base62 encoder for range-allocated / Snowflake IDs (zero collisions)
const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function encodeBase62(num: bigint): string {
  if (num === 0n) return ALPHABET[0];
  let n = num;
  let out = "";
  while (n > 0n) {
    out = ALPHABET[Number(n % 62n)] + out;
    n /= 62n;
  }
  return out.padStart(7, "0");
}

// Redirect handler with L1 -> Redis -> DB + non-blocking analytics
export async function resolveShortCode(code: string) {
  const cached = await redis.get(\`url:\${code}\`);
  if (cached === "__404__") return null; // Negative cache blocks 404 storms
  if (cached) return cached;

  const row = await db.shortUrl.findUnique({ where: { shortCode: code } });
  if (!row || (row.expiresAt && row.expiresAt < new Date())) {
    await redis.set(\`url:\${code}\`, "__404__", "EX", 60);
    return null;
  }
  await redis.set(\`url:\${code}\`, row.longUrl, "EX", 86400);
  return row.longUrl;
}
\`\`\``,
        rubricFocus: [
          "Base62 encoding / Snowflake / KGS (Key Generation Service) collision handling",
          "301 vs 302 redirect trade-off for analytics vs caching",
          "Cache-aside with Redis + Bloom filter / negative caching for 404 storms",
          "Async click analytics pipeline (queue -> batch DB write)",
        ],
      },
      referenceMd: `### Reference Architecture Summary
1. **Key Generation (Collision-Free):** Use a distributed 64-bit ID generator (Snowflake or range allocator) encoded in **Base62** (\`62^7 ≈ 3.5 trillion\` unique codes) — zero collision retries needed.
2. **Read Path (Sub-20ms):** Check **L1 in-memory cache → Redis** (\`code -> longUrl\`) first; on miss, read from the sharded DB and populate Redis with a TTL. Add a **Bloom filter** or short negative TTL (\`60s\`) to block 404 cache penetration.
3. **301 vs. 302 Redirect:** Use **302 Found** if click analytics are required; use **301 Moved Permanently** if minimizing origin/CDN load matters more than click counts.
4. **Async Click Analytics:** Never block redirects on \`UPDATE clicks = clicks + 1\`. Push click events to **Kafka/SQS** and batch-aggregate into an analytics store.
5. **Storage & Sharding:** 6B rows × ~500 bytes ≈ **3 TB** over 5 years — sharded by \`HASH(short_code)\` across PostgreSQL or DynamoDB/Cassandra.`,
    },
  },
  {
    slug: "c2-rate-limiter-service",
    code: "C2",
    name: "Distributed Rate Limiter Service",
    description:
      "Design a multi-region API Gateway rate limiter supporting per-user and per-IP quotas across thousands of app instances with minimal latency overhead.",
    coreTradeoff:
      "Strict global accuracy (centralized atomic Redis Lua script) vs. ultra-low latency & fault tolerance (local in-memory counters with async sync)",
    invariaNote:
      "Invaria enforces per-user & per-IP rate limiting in middleware and API routes (`src/lib/rate-limit.ts`) plus bounded queue load shedding (HTTP 429) on the Render runner.",
    orderIndex: 2,
    exercise: {
      slug: "hld-rate-limiter-service",
      title: "Design a Distributed Rate Limiter",
      twinSlug: "hld-url-shortener",
      promptMd:
        "Design a **Distributed Rate Limiter** sitting in front of a fleet of API microservices handling **100,000 requests/second**.\n\nSpecify where the limiter lives (Gateway vs. sidecar), which algorithm you choose (Token Bucket, Sliding Window Log/Counter), how you eliminate race conditions across multiple API instances, and what happens if the rate-limiter datastore goes down.",
      payload: {
        kind: "hld",
        scaleTargets: [
          "100,000 QPS peak across 200+ stateless API gateway nodes",
          "< 2ms p99 overhead added by rate limit check",
          "Configurable rules per user, IP, and endpoint (e.g. 100 req/min)",
          "High availability: rate limiter failure must not take down core APIs",
        ],
        keyRequirements: [
          "Enforce per-user, per-IP, and per-route quotas accurately",
          "Return HTTP 429 with `X-RateLimit-Remaining` and `Retry-After` headers",
          "Prevent race conditions under concurrent requests from the same user",
          "Support dynamic rule updates without redeploying gateways",
        ],
        prerequisites: [
          {
            code: "A3",
            slug: "a3-scaling-and-load-balancing",
            title: "Scaling & Load Balancing",
            why: "Understand why stateless API gateways need shared state or sticky routing.",
          },
          {
            code: "A4",
            slug: "a4-caching-and-cdns",
            title: "Caching & CDNs",
            why: "Use Redis in-memory data structures and local rule caches for <2ms overhead.",
          },
          {
            code: "A9",
            slug: "a9-reliability-and-rate-limiting",
            title: "Reliability & Rate Limiting",
            why: "Compare Token Bucket, Leaky Bucket, Fixed Window, and Sliding Window Counter.",
          },
          {
            code: "A12",
            slug: "a12-locking-idempotency-transactions",
            title: "Locking, Idempotency & Transactions",
            why: "Eliminate read-modify-write race conditions with atomic Redis Lua scripts.",
          },
        ],
        starterMermaid: `flowchart LR
  Client["Client"] --> GW["API Gateway"]
  GW --> Redis["Redis Cluster (Atomic Lua)"]
  GW -->|Allowed| API["Backend Services"]
  GW -.->|Denied| R429["HTTP 429 Too Many Requests"]`,
        referenceMermaid: `flowchart LR
  Client["Client"] --> GW["API Gateway Fleet (200+ nodes)"]
  Rules["Config Store (etcd / DB)"] -.->|Poll every 30s| LocalRules["Gateway Local Rule Cache"]
  GW --> LocalRules
  GW -->|Atomic EVALSHA| Redis["Sharded Redis Cluster"]
  GW -.->|Redis Down Fallback| LocalFallback["Local In-Memory Limiter (Fail-Open)"]
  GW -->|Allowed| Backend["Microservices"]
  GW -.->|Quota Exceeded| R429["HTTP 429 + Retry-After"]`,
        studyGuideMd: `### 1. Step-by-Step Scale Math
- **Traffic:** 100,000 QPS peak across 200 gateway nodes = ~500 QPS per gateway.
- **Redis Capacity:** A single Redis shard handles ~100k simple ops/sec; for Lua scripts with headroom and HA, deploy a **3–6 shard Redis Cluster** sharded by \`rate_limit_key\` (\`userId:route\`).
- **Memory per Active Key:** Token Bucket stores only \`tokens\` (8B) + \`last_refill_ts\` (8B) + key overhead ≈ **~80 bytes/user**. Even **10 million active users** take only **~800 MB RAM**!
- **Latency Budget:** Same-AZ Redis call = ~0.4–0.8ms. Local rule lookup = ~0.01ms. Total p99 overhead stays **< 2ms**.

### 2. Choosing the Right Algorithm
| Algorithm | Memory / User | Handles Bursts? | Boundary Spike Bug? | Best For |
|---|---|---|---|---|
| **Token Bucket** | O(1) (2 numbers) | Yes (up to bucket capacity) | No | General REST APIs (Stripe, AWS API Gateway) |
| **Sliding Window Counter** | O(1) (2 counters) | Smoothly | Minimal (~0.003% error) | Strict per-minute/hour quotas |
| **Sliding Window Log** | O(N) timestamps | Exact | No | Low-volume critical endpoints (OTP, password reset) |
| **Fixed Window** | O(1) (1 counter) | No | **Yes (2x burst at window edge)** | Simple internal counters only |

### 3. Two Critical Deep Dives
1. **Eliminating Distributed Race Conditions (Atomic Lua Script):**
   - If Gateway A and Gateway B both run \`GET tokens\` (= 1), both see \`1 > 0\`, both allow the request, and both write \`SET tokens 0\` — **double spend!**
   - **Fix:** Push the entire read-refill-check-decrement logic into a **single Redis Lua script** (\`EVALSHA\`). Redis executes each Lua script atomically on its single-threaded event loop — zero race conditions, zero distributed locks, and only **1 network round-trip**.
2. **Fail-Open vs. Fail-Closed When Redis Goes Down:**
   - If Redis has a 10-second failover, blocking all traffic (**fail-closed**) turns a cache blip into a total site outage.
   - **Production rule:** **Fail-open** for normal read/product APIs (allow traffic + emit critical SRE alert + fall back to a coarse local in-memory limiter per gateway node). Use **fail-closed** only on high-risk endpoints (login, OTP send, payment capture, paid AI inference).

### 4. Production Failure Modes & Mitigations
- **Rule Config Lookups Hitting DB:** Never query Postgres for rate-limit rules on every request. Cache rules in gateway memory and refresh every 30s via pub/sub or polling.
- **Multi-Region Clock Skew:** Never pass the gateway's \`Date.now()\` into Redis if nodes have clock drift; use \`redis.call("TIME")\` inside the Lua script as the single source of truth.
- **Client Retry Storms After 429:** Always return \`Retry-After\`, \`X-RateLimit-Limit\`, and \`X-RateLimit-Remaining\` headers so well-behaved SDKs back off cleanly.

### 5. How to Implement This in Your Own Project (Atomic Redis Lua Token Bucket)
\`\`\`lua
-- token_bucket.lua (executed atomically in Redis via EVALSHA)
local key = KEYS[1]
local capacity = tonumber(ARGV[1])
local refill_per_sec = tonumber(ARGV[2])
local now = tonumber(redis.call("TIME")[1])

local data = redis.call("HMGET", key, "tokens", "ts")
local tokens = tonumber(data[1]) or capacity
local last_ts = tonumber(data[2]) or now

local elapsed = math.max(0, now - last_ts)
tokens = math.min(capacity, tokens + elapsed * refill_per_sec)

if tokens < 1 then
  return {0, math.floor(tokens)} -- Denied (HTTP 429)
end

tokens = tokens - 1
redis.call("HMSET", key, "tokens", tokens, "ts", now)
redis.call("EXPIRE", key, math.ceil(capacity / refill_per_sec) * 2)
return {1, math.floor(tokens)} -- Allowed
\`\`\``,
        rubricFocus: [
          "Algorithm comparison: Token Bucket vs Sliding Window Counter",
          "Atomic Redis Lua script to eliminate read-modify-write race conditions",
          "Fail-open vs fail-closed policy when Redis is unreachable",
          "Sharding Redis cluster by userId/key + rule caching in gateway memory",
        ],
      },
      referenceMd: `### Reference Architecture Summary
1. **Placement:** Deploy as middleware inside the **API Gateway** (Envoy / Nginx / Edge Proxy) so abusive traffic is rejected before hitting backend services.
2. **Algorithm:** **Token Bucket** (handles controlled bursts cleanly, O(1) memory per key) or **Sliding Window Counter** (smooths fixed-window boundary spikes with 2 counters per user).
3. **Eliminating Race Conditions:** Never do \`GET\` then \`SET\` in app code. Execute the check-and-decrement inside a single **Redis Lua script** using \`redis.call("TIME")\`.
4. **Fail-Open vs. Fail-Closed:** Default to **fail-open** (with coarse local in-memory fallback + SRE alert) for consumer APIs; use **fail-closed** only for login/OTP/AI spend endpoints.
5. **Dynamic Rules:** Store rule configs in a config store and poll/push into gateway local memory every 30s so rule lookups never touch disk.`,
    },
  },
  {
    slug: "c3-notification-system",
    code: "C3",
    name: "Scalable Notification System",
    description:
      "Design a multi-channel notification platform (Push, SMS, Email) supporting 10M+ daily alerts with user preferences, priority queues, retries, and zero duplicate sends.",
    coreTradeoff:
      "Delivery reliability & ordering (persistent queues + retries + DLQ) vs. burst throughput and third-party vendor cost",
    invariaNote:
      "Like any notification pipeline, decoupling slow external API calls behind bounded async queues prevents slow third-party providers from blocking core user actions.",
    orderIndex: 3,
    exercise: {
      slug: "hld-notification-system",
      title: "Design a Multi-Channel Notification System",
      twinSlug: "hld-online-code-judge",
      promptMd:
        "Design a **Notification System** that delivers **OTP/security alerts (real-time)** and **marketing/digest notifications (bulk)** across **Mobile Push (APNs/FCM), SMS (Twilio), and Email (SES/SendGrid)**.\n\nAddress channel fan-out, priority isolation (so a 5M marketing blast never delays a 2FA OTP!), user opt-out preferences, deduplication, and vendor failover.",
      payload: {
        kind: "hld",
        scaleTargets: [
          "10M+ notifications per day across Push, SMS, and Email",
          "Critical OTP/security alerts delivered in < 3 seconds p99",
          "Zero duplicate sends on worker retries",
          "Graceful failover if a third-party SMS/Email provider goes down",
        ],
        keyRequirements: [
          "Support multiple channels (Push, SMS, Email) with template rendering",
          "Isolate high-priority transactional alerts from bulk promotional blasts",
          "Respect per-user channel preferences, quiet hours, and rate caps",
          "Track delivery status (queued, sent, failed, bounced) and retry safely",
        ],
        prerequisites: [
          {
            code: "A8",
            slug: "a8-async-processing-and-queues",
            title: "Async Processing & Queues",
            why: "Separate priority queues, worker pools, exponential backoff retries, and DLQs.",
          },
          {
            code: "A9",
            slug: "a9-reliability-and-rate-limiting",
            title: "Reliability & Rate Limiting",
            why: "Protect third-party SMS/Email quotas and add circuit-breaker vendor failover.",
          },
          {
            code: "A10",
            slug: "a10-observability-and-security",
            title: "Observability & Security",
            why: "Track delivery webhooks, bounce rates, and end-to-end OTP p99 latency.",
          },
          {
            code: "A12",
            slug: "a12-locking-idempotency-transactions",
            title: "Locking, Idempotency & Transactions",
            why: "Prevent duplicate SMS/email sends under at-least-once queue delivery.",
          },
        ],
        starterMermaid: `flowchart LR
  Svc["Caller Services"] --> API["Notification API"]
  API --> HighQ["High-Priority Queue (OTP)"]
  API --> BulkQ["Bulk Queue (Marketing)"]
  HighQ --> Workers["Channel Workers"]
  BulkQ --> Workers`,
        referenceMermaid: `flowchart LR
  Svc["Caller Services"] --> API["Notification API (Idempotency Check)"]
  API --> Prefs[("User Prefs & Templates (Redis + DB)")]
  API --> CriticalQ["Critical Queue (OTP / Security)"]
  API --> BulkQ["Bulk Queue (Marketing / Digest)"]
  CriticalQ --> SmsW["SMS Workers"]
  CriticalQ --> PushW["Push Workers"]
  BulkQ --> EmailW["Email Workers"]
  SmsW --> VendorA["Primary SMS (Twilio)"]
  SmsW -.->|Circuit Open| VendorB["Fallback SMS (Vonage)"]
  EmailW --> SES["SES / SendGrid"]
  SmsW -.->|Max Retries| DLQ["Dead-Letter Queue + Alert"]`,
        studyGuideMd: `### 1. Step-by-Step Scale Math
- **Daily Volume:** 10M notifications/day ÷ 86,400 s ≈ **~115 avg notifications/sec**.
- **Burst Reality (Why Averages Lie):** A promotional campaign or breaking-news push can enqueue **5,000,000 messages in 60 seconds** (~83,000 writes/sec into queues).
- **The Golden Rule:** If Critical OTPs and Bulk Marketing share the same queue, a 5M marketing blast will delay a user's login OTP by 15+ minutes. **Always isolate queues AND worker fleets by priority tier.**

### 2. API Contract & Data Model
\`\`\`http
POST /api/v1/notifications
Headers: Idempotency-Key: order-98231-shipped-sms
Body: {
  "userId": "usr_123",
  "priority": "critical",
  "channels": ["sms", "push"],
  "templateId": "otp_login_v2",
  "params": { "code": "482910" }
}
\`\`\`

\`\`\`sql
CREATE TABLE notification_logs (
  id              UUID PRIMARY KEY,
  idempotency_key VARCHAR(128) NOT NULL UNIQUE,
  user_id         VARCHAR(64) NOT NULL,
  channel         VARCHAR(16) NOT NULL, -- push | sms | email
  priority        VARCHAR(16) NOT NULL, -- critical | normal | bulk
  status          VARCHAR(24) NOT NULL, -- queued | sent | delivered | failed | dlq
  vendor_msg_id   VARCHAR(128),
  attempts        INT NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
\`\`\`

### 3. Two Critical Deep Dives
1. **Zero Duplicate Sends Under At-Least-Once Delivery:**
   - Queues like SQS and Kafka guarantee **at-least-once** delivery — if a worker crashes right after calling Twilio but before acknowledging the queue message, the message is redelivered!
   - **Fix:** Require an \`idempotency_key\` from callers. Before calling the vendor, atomically claim the key in Redis (\`SET notif:dedup:{key} 1 NX EX 86400\`) or via a \`UNIQUE\` constraint on \`notification_logs.idempotency_key\`. If already sent, ACK and skip.
2. **Per-User Preferences, Quiet Hours & Rate Caps:**
   - Before enqueueing to channel queues, check user preferences (cached in Redis): opted out of marketing? In quiet hours (11 PM – 7 AM local time)? Already received 3 marketing pushes today?
   - **Rule:** Transactional/security alerts (\`priority = critical\`) bypass quiet hours and marketing opt-outs; promotional messages respect all three.

### 4. Production Failure Modes & Mitigations
- **Vendor Outage (e.g. Twilio 5xx spike):** Wrap each vendor client in a **circuit breaker**. When error rate exceeds 20% over 30s, automatically route SMS workers to secondary vendor (Vonage/AWS SNS).
- **Poison Messages Blocking Workers:** After 3–5 exponential-backoff retries (e.g., 5s, 30s, 2m, 10m), move the message to a **Dead-Letter Queue (DLQ)** and page on-call if DLQ depth spikes.
- **Invalid Device Tokens / Hard Bounced Emails:** Ingest vendor webhooks to mark invalid APNs/FCM tokens or bounced emails as inactive so you stop paying for dead sends and protect your sender reputation.

### 5. How to Implement This in Your Own Project
\`\`\`ts
// Idempotent worker consumer with retry classification
export async function processNotificationJob(job: NotificationJob) {
  // 1. Deduplicate before calling external paid vendor
  const claimed = await redis.set(\`notif:sent:\${job.idempotencyKey}\`, "1", "EX", 86400, "NX");
  if (!claimed) return { skipped: true };

  try {
    const vendorId = await sendWithFailover(job.channel, job.payload);
    await db.notificationLog.update({
      where: { idempotencyKey: job.idempotencyKey },
      data: { status: "sent", vendorMsgId: vendorId },
    });
  } catch (err) {
    // Release dedup lock ONLY if vendor confirmed request was never accepted
    if (isRetryableVendorError(err)) {
      await redis.del(\`notif:sent:\${job.idempotencyKey}\`);
      throw err; // Queue retries with exponential backoff -> DLQ after maxAttempts
    }
    await db.notificationLog.update({
      where: { idempotencyKey: job.idempotencyKey },
      data: { status: "failed" },
    });
  }
}
\`\`\``,
        rubricFocus: [
          "Priority queue isolation (OTP/transactional vs bulk marketing)",
          "Idempotency key / deduplication store to prevent duplicate sends on retry",
          "User preferences, quiet hours, and per-user notification frequency caps",
          "Exponential backoff retries, Dead-Letter Queue (DLQ), and multi-vendor failover",
        ],
      },
      referenceMd: `### Reference Architecture Summary
1. **Priority Isolation:** Split into separate **Critical (OTP/Security)** and **Bulk (Marketing)** topics/queues with dedicated worker pools so bulk blasts never starve time-sensitive OTPs.
2. **Pre-Send Filtering:** Check user opt-in preferences, quiet hours, and per-user frequency caps (cached in Redis) before fanning out to channel queues.
3. **Deduplication:** Require an \`idempotency_key\` per notification event and verify against a Redis/DB dedup table before invoking external vendors.
4. **Retries & DLQ:** Retry transient vendor 5xx/429 errors with **exponential backoff + jitter**; route permanently failing messages to a **Dead-Letter Queue** with alerting.
5. **Vendor Failover:** Wrap Twilio/SES/FCM behind a channel adapter with circuit-breaker health checks so workers fail over to a secondary vendor automatically.`,
    },
  },
  {
    slug: "c10-online-code-judge",
    code: "C10",
    name: "Online Code Judge (Invaria Case Study)",
    description:
      "Design a LeetCode/Invaria-style multi-language online code execution judge with sandboxed containers, bounded concurrency queues, cold-start resilience, and hidden test grading.",
    coreTradeoff:
      "Strong OS-level sandbox isolation (Firecracker microVM / rootless containers) vs. sub-second execution latency and infrastructure cost",
    invariaNote:
      "This is Invaria's real architecture: Vercel Next.js frontend + Render Docker runner, concurrency-1 execution queue (`withExecutionLock`, HTTP 429 load shedding), zero-JVM warmup pings, retry-with-backoff on 502/503, and sub-ms harness timing.",
    orderIndex: 4,
    exercise: {
      slug: "hld-online-code-judge",
      title: "Design an Online Code Judge (Invaria Architecture)",
      twinSlug: "hld-notification-system",
      promptMd:
        "Design an **Online Code Judge** (like LeetCode or Invaria) that compiles and executes untrusted **Java, TypeScript, and Python** submissions against hidden test cases, measures accurate runtime, and stays resilient under traffic spikes and container memory limits.\n\nAddress untrusted code sandboxing, execution queueing & backpressure (preventing OOM crashes when 20 users compile Java at once), accurate runtime measurement, and cold-start mitigation.",
      payload: {
        kind: "hld",
        scaleTargets: [
          "Support Java (javac + JVM), TypeScript (tsx/Node), and Python 3",
          "Strict per-submission limits: 5s timeout, bounded RAM, no network access",
          "Prevent container OOM when concurrent JVM compilations arrive",
          "Accurate per-test execution time without counting JVM/compiler startup",
        ],
        keyRequirements: [
          "Execute untrusted user code safely without exposing host env vars or filesystem",
          "Separate fast visible test runs (`Run Tests`) from full hidden grading (`Submit`)",
          "Shed excess load gracefully (HTTP 429) instead of crashing the runner",
          "Persist submissions, verdict (`Accepted`, `WA`, `TLE`, `RE`), and update mastery counts",
        ],
        prerequisites: [
          {
            code: "A3",
            slug: "a3-scaling-and-load-balancing",
            title: "Scaling & Load Balancing",
            why: "Separate lightweight stateless web APIs from heavy CPU/RAM execution workers.",
          },
          {
            code: "A8",
            slug: "a8-async-processing-and-queues",
            title: "Async Processing & Queues",
            why: "Queue submissions with bounded concurrency so heavy compiles never OOM workers.",
          },
          {
            code: "A9",
            slug: "a9-reliability-and-rate-limiting",
            title: "Reliability & Rate Limiting",
            why: "Handle 502 cold starts with bounded retries, warmup pings, and HTTP 429 backpressure.",
          },
          {
            code: "A10",
            slug: "a10-observability-and-security",
            title: "Observability & Security",
            why: "Strip env secrets from child processes, enforce timeouts, and verify service auth.",
          },
        ],
        starterMermaid: `flowchart LR
  Web["Frontend (Vercel)"] --> API["Execute API"]
  API --> Queue["Bounded Execution Queue"]
  Queue --> Runner["Sandboxed Runner (Docker)"]
  Runner --> DB["Database (Submissions & Progress)"]`,
        referenceMermaid: `flowchart LR
  Browser["Browser Workspace"] -.->|Warmup + 8m Keep-Warm| WebAPI["Next.js API (Vercel)"]
  Browser -->|Run / Submit| WebAPI
  WebAPI -->|Timing-Safe Secret + 502 Retry| RunnerAPI["Runner API (Render Docker)"]
  RunnerAPI --> Lock["Bounded Queue (Concurrency 1, Max 8)"]
  Lock -.->|Queue Full| R429["HTTP 429 Backpressure"]
  Lock --> Sandbox["Isolated Temp Dir + Stripped Env + Timeout"]
  Sandbox --> Harness["Sub-ms Harness (Java / TS / Python)"]
  WebAPI --> DB[("Turso / Postgres (Submissions + Progress)")]`,
        studyGuideMd: `### 1. Why Code Judges Are Architecturally Unique
Unlike CRUD apps, an Online Code Judge executes **arbitrary, untrusted, CPU/RAM-heavy code** submitted by users:
- **Security hazard:** User code could try \`process.env\`, \`cat /etc/passwd\`, fork bombs, or outbound HTTP calls.
- **Memory hazard:** A single \`javac\` + \`java\` invocation easily spikes to **150–250 MB RAM**. On a 512 MB container, just **2 concurrent Java runs** trigger the Linux OOM-killer → sudden **502 Bad Gateway**.
- **Timing hazard:** Measuring total process wall-clock time includes 400ms of JVM boot + compilation, making an O(n) Java solution look 10x slower than it actually is.

### 2. API Contract & Data Flow
\`\`\`http
POST /api/execute
Body: { "problemSlug": "two-sum", "language": "java", "code": "...", "mode": "submit" }
Response 200: {
  "status": "Accepted",
  "passedCount": 5,
  "totalCount": 5,
  "runtimeMs": 1.4,
  "results": [{ "caseIndex": 0, "passed": true, "actual": "[0,1]", "expected": "[0,1]" }]
}
\`\`\`

### 3. Two Critical Deep Dives (How Invaria Solves This in Production)
1. **Bounded Concurrency Queue + Load Shedding (Zero OOM Crashes):**
   - Running untrusted code directly inside the HTTP handler with unbounded concurrency kills the container under spikes.
   - **Fix:** Gate execution behind a **bounded in-process queue** (concurrency = 1 on 512 MB nodes, max waiting = 8; or a Redis/SQS worker pool at larger scale). If the queue is full, immediately return **HTTP 429** so the container stays healthy instead of OOM-crashing everyone.
2. **Sandboxing & Accurate Sub-ms Harness Timing:**
   - **Isolation:** Run each submission in a fresh \`/tmp/run-{uuid}\` directory, pass an **explicitly stripped \`env\`** (only \`PATH\`, zero API keys or DB URLs), enforce strict \`timeout\` + memory flags (\`-Xmx128m\`, \`NODE_OPTIONS="--max-old-space-size=192"\`), and delete the temp dir in \`finally\`. At higher scale, run workers inside **Firecracker microVMs / gVisor / nsjail** with \`--network=none\`.
   - **Accurate Timing:** Wrap the user's method inside a generated language harness that calls \`System.nanoTime()\` (Java), \`performance.now()\` (TS), or \`time.perf_counter()\` (Python) **strictly around the user function**, excluding compiler and VM boot time.

### 4. Production Failure Modes & Mitigations
- **Cold-Start 502s (Sleeping Free/Scale-to-Zero Runners):** Trigger a lightweight \`?ping=1\` warmup (zero JVM spawn) the moment the user opens a pattern or problem page, plus a keep-warm ping every 8 minutes while the tab is visible, backed by **automatic retry-with-backoff** on 502/503/504.
- **Infinite Loops (TLE):** Kill the entire process group (\`SIGKILL\`) after 5 seconds so zombie child processes don't leak CPU/RAM.
- **Stale Dashboard Counts After Submit:** Revalidate cached server views (\`revalidatePath\`) and trigger \`router.refresh()\` after persisting an Accepted submission.

### 5. How to Implement a Bounded Execution Lock in Your Own Project
\`\`\`ts
// Concurrency-1 FIFO queue with bounded depth (prevents OOM crashes under spikes)
const MAX_PENDING = 8;
let pendingCount = 0;
let queueTail: Promise<void> = Promise.resolve();

export async function withExecutionLock<T>(task: () => Promise<T>): Promise<T> {
  if (pendingCount >= MAX_PENDING) {
    throw new Error("QUEUE_FULL"); // Map to HTTP 429 Too Many Requests
  }
  pendingCount++;
  const prev = queueTail;
  let release!: () => void;
  queueTail = new Promise<void>((resolve) => {
    release = resolve;
  });

  await prev;
  try {
    return await task();
  } finally {
    pendingCount--;
    release();
  }
}
\`\`\``,
        rubricFocus: [
          "Untrusted code sandboxing (container/microVM, stripped env, timeouts, no network)",
          "Bounded execution queue & HTTP 429 load shedding to prevent JVM OOM crashes",
          "Sub-ms in-harness timing vs wall-clock compile/JVM startup overhead",
          "Cold-start mitigation (warmup pings, keep-warm, bounded retry-with-backoff)",
        ],
      },
      referenceMd: `### Reference Architecture Summary
1. **Hybrid Architecture:** Keep the web app stateless on an edge/serverless tier (Vercel) and delegate untrusted code execution to dedicated isolated worker containers (Render Docker / Firecracker microVMs) authenticated with a timing-safe shared secret.
2. **Sandboxing:** Isolate every run in a fresh temp directory with stripped environment variables, strict CPU/wall-clock timeouts, memory caps (\`-Xmx\`, \`--max-old-space-size\`), and zero outbound network access in production sandboxes.
3. **Bounded Concurrency & Backpressure:** Serialize heavy compiles/runs per memory-constrained worker using a bounded queue (e.g., concurrency 1, max 8 waiting) and shed excess load with **HTTP 429** instead of letting concurrent JVMs trigger OOM-kills (502s).
4. **Accurate Timing:** Measure execution time **inside** the generated language harness (\`System.nanoTime()\`, \`performance.now()\`, \`time.perf_counter()\`) rather than outer process wall-clock time.
5. **Cold-Start Resilience:** Fire a zero-JVM \`?ping=1\` warmup when the user opens a pattern/problem page, keep warm while active, and retry transient 502/503s with bounded backoff.`,
    },
  },
];
