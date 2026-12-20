import type { HldCaseStudySeed } from "./seed-hld";

export const HLD_CASE_STUDIES_EXPANDED: HldCaseStudySeed[] = [
  {
    slug: "c4-chat-system",
    code: "C4",
    name: "Real-Time Chat System (WhatsApp / Slack)",
    description:
      "Design a 1-on-1 and group messaging platform supporting 50M daily active users with persistent WebSocket connections, presence indicators, offline delivery, and ordered message history.",
    coreTradeoff:
      "Stateful WebSocket servers (sub-50ms real-time push, complex connection routing) vs. HTTP polling (stateless, wastes bandwidth and battery)",
    invariaNote:
      "Separating stateful WebSocket edge gateways from stateless message persistence workers keeps deploys fast without dropping active user sockets.",
    orderIndex: 5,
    exercise: {
      slug: "hld-chat-system",
      title: "Design a Real-Time Chat System",
      twinSlug: "hld-news-feed",
      promptMd:
        "Design a **Real-Time Chat System** (like WhatsApp or Slack) supporting 1-on-1 chats, small-to-medium group chats (up to 500 members), online/offline presence, and reliable delivery when recipients reconnect.\n\nAddress stateful WebSocket routing across servers, message ordering (Snowflake IDs), offline push notification fallback, and scalable message storage.",
      payload: {
        kind: "hld",
        scaleTargets: [
          "50M daily active users, 5M concurrent WebSocket connections",
          "~40B messages/day (~460,000 msg/sec avg, ~1.5M peak)",
          "p99 delivery latency < 150ms for online users",
          "Strict per-conversation ordering and durable history",
        ],
        keyRequirements: [
          "Real-time 1-on-1 and group messaging (up to 500 users/group)",
          "Delivery receipts (sent, delivered, read) and online/last-seen presence",
          "Store-and-forward offline delivery + push notifications (APNs/FCM)",
          "Paginated message history sync across multiple devices",
        ],
        prerequisites: [
          { code: "A1", slug: "a1-how-the-web-works", title: "How the Web Works", why: "Understand persistent full-duplex WebSockets vs HTTP long-polling." },
          { code: "A6", slug: "a6-replication-and-partitioning", title: "Replication & Sharding", why: "Partition trillions of messages by (channel_id, message_id) in Cassandra/ScyllaDB." },
          { code: "A8", slug: "a8-async-processing-and-queues", title: "Async Processing & Queues", why: "Route messages between WebSocket servers via Redis Pub/Sub or Kafka." },
          { code: "A11", slug: "a11-storage-and-search-internals", title: "Storage & Search Internals", why: "Why LSM-tree stores (Cassandra/ScyllaDB) excel at write-heavy chat logs." },
        ],
        starterMermaid: `flowchart LR
  Sender["Sender Client"] -->|WebSocket| WS1["Chat Gateway A"]
  WS1 --> Router["Message Router / PubSub"]
  Router --> WS2["Chat Gateway B"]
  WS2 -->|WebSocket| Receiver["Receiver Client"]`,
        referenceMermaid: `flowchart LR
  Sender["Sender"] -->|WSS| WS1["Chat Server A"]
  WS1 --> MsgSvc["Message Service (Snowflake ID)"]
  MsgSvc --> DB[("ScyllaDB / Cassandra (channel_id, msg_id)")]
  MsgSvc --> Session["Session Registry (Redis: userId -> serverId)"]
  MsgSvc --> Bus["Kafka / Redis PubSub"]
  Bus --> WS2["Chat Server B"]
  WS2 -->|WSS| Receiver["Online Receiver"]
  MsgSvc -.->|Offline User| Push["Push Service (APNs / FCM)"]`,
        studyGuideMd: `### 1. Step-by-Step Scale Math
- **Concurrent Connections:** 5M active sockets. A tuned Linux server holds ~50,000–100,000 WebSockets comfortably (~20–30 KB RAM/socket = ~2–3 GB) → **~50–100 stateful Chat Gateway servers**.
- **Message Write Throughput:** 40B msgs/day ÷ 86,400 ≈ **~460k writes/sec** (1.5M peak). Too write-heavy for a single Postgres primary — ideal for **LSM-tree wide-column DB** (Cassandra / ScyllaDB).
- **Storage:** 40B × 100 bytes ≈ **4 TB/day** (~1.4 PB/year before compression).

### 2. Data Model (Cassandra / ScyllaDB)
\`\`\`sql
CREATE TABLE messages (
  channel_id   UUID,
  message_id   BIGINT, -- Time-sortable Snowflake ID (guarantees ordering!)
  sender_id    UUID,
  body         TEXT,
  created_at   TIMESTAMP,
  PRIMARY KEY ((channel_id), message_id)
) WITH CLUSTERING ORDER BY (message_id DESC);
-- Partitioning by channel_id keeps all recent messages of a chat on the same node!
-- Paginating "last 50 messages" is a single sequential disk range scan.
\`\`\`

### 3. Two Critical Deep Dives
1. **Routing Messages Between Stateful WebSocket Servers:**
   - User A is connected to \`ChatServer-1\`; User B is on \`ChatServer-42\`.
   - Maintain a lightweight **Session Registry** in Redis (\`user:B -> ChatServer-42\`). When A sends a message to B, the Message Service persists it first, looks up B's gateway in Redis, and publishes to \`server:ChatServer-42\` (or per-user Kafka/Redis channel). If B has no active entry, trigger a Push Notification.
2. **Presence Without Thundering Herds:**
   - Don't update Postgres every second for "online". Have clients send a lightweight **heartbeat every 30s** updating \`SET presence:{userId} 1 EX 45\` in Redis.
   - For group chats, only fan-out presence changes to users currently viewing the same active channel (lazy subscription) instead of broadcasting to all 500 friends on every reconnect.

### 4. Production Failure Modes & Mitigations
- **WebSocket Server Crash (100k users disconnect at once):** Clients must reconnect with **exponential backoff + random jitter** (1s–30s) so they don't DDoS the auth/handshake layer.
- **Duplicate / Out-of-Order Retries on Flaky Mobile Networks:** Client attaches a \`client_msg_id\` (UUID) for deduplication; server assigns the canonical **Snowflake ID** so both participants see the exact same order.

### 5. How to Implement in Your Own Project (WebSocket Gateway Registry)
\`\`\`ts
// Minimal Redis-backed cross-server WebSocket routing pattern
export async function deliverToUser(userId: string, payload: object) {
  const targetServer = await redis.get(\`ws:user:\${userId}\`);
  if (!targetServer) {
    await enqueuePushNotification(userId, payload); // Offline fallback
    return;
  }
  await redis.publish(\`ws:server:\${targetServer}\`, JSON.stringify({ userId, payload }));
}
\`\`\``,
        rubricFocus: [
          "Stateful WebSocket gateway routing via Redis session registry + Pub/Sub",
          "Snowflake IDs for per-channel message ordering & client deduplication",
          "Wide-column LSM storage partitioned by (channel_id, message_id)",
          "Heartbeat-based presence with TTL + reconnect jitter to prevent thundering herds",
        ],
      },
      referenceMd: `### Reference Architecture Summary
1. **Connection Layer:** Maintain persistent WebSockets on a fleet of Chat Gateways; store \`userId -> gatewayId\` in Redis.
2. **Persistence & Ordering:** Assign time-sortable **Snowflake IDs** and write to ScyllaDB/Cassandra partitioned by \`(channel_id, message_id DESC)\`.
3. **Delivery:** Online recipients receive instant push via Gateway Pub/Sub; offline recipients get APNs/FCM push and sync missed messages using \`last_seen_message_id\`.
4. **Presence:** 30s client heartbeats refreshing a 45s Redis TTL key.`,
    },
  },
  {
    slug: "c5-news-feed",
    code: "C5",
    name: "Social News Feed (X / Instagram)",
    description:
      "Design a personalized home timeline serving 100M+ daily readers using hybrid fan-out (push for regular users, pull for celebrities), cursor pagination, and Redis timeline caches.",
    coreTradeoff:
      "Fan-out on Write (O(1) instant feed reads, expensive writes for celebrities with 50M followers) vs. Fan-out on Read (fast writes, slow read-time merge across hundreds of accounts)",
    invariaNote:
      "The Hybrid Fan-out pattern is the textbook example of solving hot-key asymmetry by splitting normal traffic from power-law celebrity traffic.",
    orderIndex: 6,
    exercise: {
      slug: "hld-news-feed",
      title: "Design a Social News Feed",
      twinSlug: "hld-chat-system",
      promptMd:
        "Design a **Social News Feed** (like X/Twitter or Instagram) where users follow others, publish posts with media, and load their home feed in **< 200ms p99**.\n\nExplain how you handle both normal users (200 followers) and celebrities (50M followers) without lagging writes or blowing up read latency.",
      payload: {
        kind: "hld",
        scaleTargets: [
          "100M DAU, 500M feed reads/day (~6,000 avg QPS, ~30,000 peak)",
          "5M new posts/day (~60 avg write QPS, ~300 peak)",
          "Celebrity accounts with 50M+ followers",
          "p99 feed load latency < 200ms",
        ],
        keyRequirements: [
          "Publish posts (text + media URLs) and follow/unfollow accounts",
          "Fetch paginated home feed ordered by recency/ranking",
          "Handle celebrity posts without causing 50M-write fan-out storms",
          "Hydrate post metadata, author info, and like counts quickly",
        ],
        prerequisites: [
          { code: "A4", slug: "a4-caching-and-cdns", title: "Caching & CDNs", why: "Pre-compute timeline post IDs in Redis Sorted Sets and serve media from CDN." },
          { code: "A6", slug: "a6-replication-and-partitioning", title: "Replication & Sharding", why: "Avoid celebrity hot-key bottlenecks via hybrid fan-out." },
          { code: "A8", slug: "a8-async-processing-and-queues", title: "Async Processing & Queues", why: "Run fan-out workers asynchronously off Kafka after post creation." },
        ],
        starterMermaid: `flowchart LR
  User["User"] --> API["Feed / Post API"]
  API --> PostDB["Post DB"]
  API --> Queue["Fan-out Queue"]
  Queue --> Cache["Redis Timelines"]`,
        referenceMermaid: `flowchart LR
  Author["Author"] --> PostAPI["Post Service"]
  PostAPI --> PostDB[("Post DB")]
  PostAPI --> Kafka["Kafka: post.created"]
  Kafka --> Fanout["Fan-out Workers (if followers < 10k)"]
  Fanout --> RedisFeed[("Redis Timeline ZSET (postIds only)")]
  Reader["Reader"] --> FeedAPI["Feed Read Service"]
  FeedAPI --> RedisFeed
  FeedAPI -->|Merge Top Celebrities| CelebCache[("Celebrity Recent Posts Cache")]
  FeedAPI --> Hydrate["Post & User Hydration Cache"]`,
        studyGuideMd: `### 1. Step-by-Step Scale Math
- **Timeline Cache Size:** Store only **post IDs** (8 bytes) + timestamp score (8 bytes) in a Redis Sorted Set (\`ZSET\`), capped at the latest **500 posts/user** → \`500 × 16 B = 8 KB/user\`.
- For **100M active users** (or 30M hot daily readers cached in RAM): \`30M × 8 KB ≈ 240 GB RAM\` across a Redis Cluster. Never cache full post JSON inside every follower's feed!

### 2. The Hybrid Fan-Out Strategy (Core Deep Dive)
- **Normal Users (< 10,000 followers) → Fan-out on Write (Push):** When Alice posts, an async worker fetches her 300 followers and runs \`ZADD feed:{followerId} {ts} {postId}\` in Redis. Feed reads are a single O(1) \`ZREVRANGE\`!
- **Celebrities (≥ 10,000 followers) → Fan-out on Read (Pull):** When a celebrity with 50M followers posts, do **NOT** push to 50M Redis keys. Write the post once to \`celeb_posts:{celebId}\`. When a reader opens their feed, the Feed Service fetches their precomputed Redis list **plus** recent posts from the ~2–5 celebrities they follow, and k-way merges them in memory!

### 3. Cursor Pagination (Why \`OFFSET\` Breaks Feeds)
- Never use \`SELECT ... OFFSET 20 LIMIT 20\` on a live feed — if 3 new posts arrive while scrolling, items duplicate or get skipped.
- **Fix:** Use **cursor pagination** (\`GET /api/v1/feed?before_id=98234123&limit=20\`) backed by \`ZREVRANGEBYSCORE\`.

### 4. How to Implement Hybrid Merge in Your Project
\`\`\`ts
// Hybrid Feed Read: O(1) precomputed ZSET + merge followed celebrities
export async function getHomeFeed(userId: string, cursorTs: number, limit = 20) {
  const [normalIds, followedCelebs] = await Promise.all([
    redis.zrevrangebyscore(\`feed:\${userId}\`, cursorTs - 1, "-inf", "WITHSCORES", "LIMIT", 0, limit),
    getFollowedCelebrities(userId),
  ]);
  const celebLists = await Promise.all(
    followedCelebs.map((cid) =>
      redis.zrevrangebyscore(\`celeb:\${cid}\`, cursorTs - 1, "-inf", "WITHSCORES", "LIMIT", 0, limit)
    )
  );
  const mergedTopIds = mergeAndTakeTopK([normalIds, ...celebLists], limit);
  return hydratePosts(mergedTopIds); // Batch MGET from Post Cache -> DB fallback
}
\`\`\``,
        rubricFocus: [
          "Hybrid fan-out (push for regular users, pull-merge for celebrities)",
          "Caching post IDs only in Redis ZSETs + batch hydration layer",
          "Cursor-based pagination instead of OFFSET/LIMIT",
          "Async fan-out via Kafka + CDN for media assets",
        ],
      },
      referenceMd: `### Reference Architecture Summary
1. **Hybrid Fan-Out:** Push post IDs asynchronously to Redis \`ZSET\` timelines for normal users; pull & merge at read time for high-follower celebrity accounts.
2. **Thin Timelines:** Cache only \`(postId, timestamp)\` in timelines and batch-hydrate post text/author/counts from a dedicated Post Cache.
3. **Pagination:** Use keyset/cursor pagination (\`before_id\`) to avoid duplicates when new posts arrive.`,
    },
  },
  {
    slug: "c6-video-streaming",
    code: "C6",
    name: "Video Streaming Platform (YouTube / Netflix)",
    description:
      "Design a global video upload, transcoding, and adaptive bitrate streaming platform (HLS/DASH) serving petabytes of video via Object Storage and Edge CDNs.",
    coreTradeoff:
      "Pre-transcoding every resolution/codec upfront (higher compute & storage cost, instant playback) vs. on-demand transcoding for long-tail videos (saves cost, cold-start delay)",
    invariaNote:
      "Never proxy large binary uploads or video streams through your Node/Next.js API servers — always use pre-signed S3/R2 URLs and Edge CDNs.",
    orderIndex: 7,
    exercise: {
      slug: "hld-video-streaming",
      title: "Design a Video Streaming Platform",
      twinSlug: "hld-search-autocomplete",
      promptMd:
        "Design a **Video Streaming Platform** (like YouTube or Netflix) supporting resumable multi-GB uploads, parallel video transcoding into multiple resolutions (360p, 720p, 1080p, 4K), and smooth global playback even on slow mobile networks.",
      payload: {
        kind: "hld",
        scaleTargets: [
          "500 hours of video uploaded per minute (~5M videos/day)",
          "1B+ video views/day (heavily read-dominant)",
          "Time-to-first-frame (TTFF) < 1.5s globally",
          "Resumable uploads up to 20 GB per file",
        ],
        keyRequirements: [
          "Direct-to-object-storage resumable multipart uploads (pre-signed URLs)",
          "DAG transcoding pipeline splitting video into 4–6s HLS/DASH chunks",
          "Adaptive Bitrate Streaming (ABR) switching quality mid-playback",
          "Global CDN delivery for popular videos + metadata DB for views/comments",
        ],
        prerequisites: [
          { code: "A4", slug: "a4-caching-and-cdns", title: "Caching & CDNs", why: "Serve 95%+ of video chunk bytes from Edge CDN PoPs, not origin." },
          { code: "A8", slug: "a8-async-processing-and-queues", title: "Async Processing & Queues", why: "Run parallel FFmpeg GOP chunk transcoding workers via job queues." },
          { code: "A1", slug: "a1-how-the-web-works", title: "How the Web Works", why: "How HTTP chunked HLS/DASH manifests adapt bitrate over TCP/QUIC." },
        ],
        starterMermaid: `flowchart LR
  Creator["Creator"] --> S3["Object Storage (Raw)"]
  S3 --> Transcoder["Transcoding Pipeline"]
  Transcoder --> CDN["Global CDN (HLS/DASH)"]
  CDN --> Viewer["Viewer"]`,
        referenceMermaid: `flowchart LR
  Creator["Creator"] -->|1. Request Pre-Signed URL| UploadAPI["Upload API"]
  Creator -->|2. Multipart Upload| RawS3[("Raw Object Storage")]
  RawS3 -->|ObjectCreated Event| Queue["Transcode Queue"]
  Queue --> Split["GOP Splitter"]
  Split --> Workers["Parallel FFmpeg Workers (360p/720p/1080p)"]
  Workers --> EncodedS3[("Encoded Chunks + .m3u8 Manifest")]
  EncodedS3 --> CDN["Global Edge CDN"]
  CDN -->|Adaptive Bitrate HLS/DASH| Viewer["Video Player"]`,
        studyGuideMd: `### 1. Direct Multipart Uploads (Never Proxy Video Through Your API)
- A 5 GB upload through an Express/Next.js server ties up memory and times out on flaky Wi-Fi.
- **Fix:** Client asks \`POST /api/uploads/init\` → server returns **S3/R2 Multipart Pre-Signed URLs** for 10 MB parts. Client uploads parts in parallel directly to S3 and tracks ETags so dropped connections resume from the exact failed chunk.

### 2. Parallel DAG Transcoding + Adaptive Bitrate (HLS / DASH)
- Encoding a 1-hour 4K video sequentially takes hours.
- **Fix:** Split the raw video on **Group of Pictures (GOP)** keyframes into 4–6 second segments, then fan out all segments across parallel FFmpeg workers to encode \`360p, 720p, 1080p\` simultaneously (10x–30x faster!).
- Output an **HLS \`.m3u8\` master manifest** listing every resolution's segment playlist. The client player measures download speed on every 4s chunk and seamlessly steps quality up or down without rebuffering.

### 3. CDN Cost Optimization (Long-Tail Videos)
- Only ~5% of videos generate ~80% of traffic. Cache hot chunks aggressively at Edge CDN PoPs (or ISP-embedded Open Connect caches like Netflix); let rarely-watched videos pull from origin S3 on demand.

### 4. How to Implement Pre-Signed Multipart Upload Init in Your Project
\`\`\`ts
// Issue short-lived pre-signed URL so raw bytes go straight Browser -> S3/R2
export async function createUploadSession(userId: string, filename: string, contentType: string) {
  const objectKey = \`raw/\${userId}/\${crypto.randomUUID()}-\${filename}\`;
  const uploadUrl = await s3.getSignedUrlPromise("putObject", {
    Bucket: "videos-raw",
    Key: objectKey,
    ContentType: contentType,
    Expires: 900, // 15 min expiry
  });
  return { objectKey, uploadUrl };
}
\`\`\``,
        rubricFocus: [
          "Direct-to-S3 resumable multipart uploads via pre-signed URLs",
          "Parallel GOP-chunk transcoding DAG producing HLS/DASH manifests",
          "Adaptive Bitrate Streaming (ABR) on the client player",
          "Edge CDN caching for hot chunks vs origin fallback for long-tail videos",
        ],
      },
      referenceMd: `### Reference Architecture Summary
1. **Upload:** Resumable multipart upload directly to S3/R2 via pre-signed URLs.
2. **Processing:** Split video into GOP segments → parallel FFmpeg workers → emit HLS/DASH chunks + manifests.
3. **Playback:** Client fetches \`.m3u8\` manifest and streams chunks from Edge CDN with Adaptive Bitrate switching.`,
    },
  },
  {
    slug: "c7-ride-matching",
    code: "C7",
    name: "Ride Matching & Dispatch (Uber)",
    description:
      "Design a real-time geospatial dispatch system tracking 1M+ moving drivers every 4 seconds, matching riders within 5km, and preventing double-booking a driver.",
    coreTradeoff:
      "Geohash / H3 spatial grid in memory (microsecond radius lookups, needs neighbor cell checks at borders) vs. PostGIS R-tree DB queries (accurate polygons, struggles at 250k location writes/sec)",
    invariaNote:
      "Real-time location pings are ephemeral state — keep live driver coordinates in Redis GEO / H3 in-memory indexes, and only persist completed trip breadcrumbs asynchronously.",
    orderIndex: 8,
    exercise: {
      slug: "hld-ride-matching",
      title: "Design a Ride-Matching System (Uber)",
      twinSlug: "hld-ticket-booking",
      promptMd:
        "Design a **Ride-Matching & Dispatch Service** (like Uber or Lyft) that ingests live GPS updates from **1M active drivers** every 4 seconds, finds the nearest available drivers for a rider, and assigns exactly one driver without double-booking.",
      payload: {
        kind: "hld",
        scaleTargets: [
          "1M active drivers sending GPS pings every 4s (~250,000 location writes/sec)",
          "100,000 ride requests/minute at rush-hour peak",
          "Nearby-driver search < 100ms p99",
          "Zero double-assignments of the same driver to two riders",
        ],
        keyRequirements: [
          "Ingest high-frequency driver GPS coordinates & mark stale drivers offline",
          "Query nearest available drivers within a 3–5 km radius + ETA ranking",
          "Offer ride sequentially to top candidates with 15s accept timeout",
          "Guarantee a driver is locked to at most one active offer or trip",
        ],
        prerequisites: [
          { code: "A4", slug: "a4-caching-and-cdns", title: "Caching & CDNs", why: "Store ephemeral driver GPS coordinates in Redis GEO / in-memory spatial grids." },
          { code: "A6", slug: "a6-replication-and-partitioning", title: "Replication & Sharding", why: "Shard location servers cleanly by city / H3 cell region." },
          { code: "A12", slug: "a12-locking-idempotency-transactions", title: "Locking, Idempotency & Transactions", why: "Use atomic TTL locks so two riders never dispatch the same driver." },
        ],
        starterMermaid: `flowchart LR
  Driver["Driver App (GPS every 4s)"] --> LocSvc["Location Service"]
  LocSvc --> GeoIndex["Geospatial Index (Redis GEO / H3)"]
  Rider["Rider App"] --> Dispatch["Dispatch Service"]
  Dispatch --> GeoIndex`,
        referenceMermaid: `flowchart LR
  Driver["Driver App (4s GPS)"] --> LocSvc["Location Ingestion Service"]
  LocSvc --> RedisGeo[("Sharded Redis GEO / H3 Index (by City)")]
  Rider["Rider App"] --> TripSvc["Trip / Dispatch Service"]
  TripSvc --> RedisGeo
  TripSvc --> ETA["Routing / ETA Service"]
  TripSvc --> Lock[("Redis Atomic Driver Lock (15s TTL)")]
  TripSvc --> TripDB[("Trips DB (Postgres)")]`,
        studyGuideMd: `### 1. Step-by-Step Scale Math
- **Location Write QPS:** 1,000,000 active drivers ÷ 4s = **250,000 GPS updates/sec**.
- **Why Relational DBs Fail Here:** Updating 250k rows/sec in Postgres creates massive WAL + B-Tree write amplification for coordinates that become obsolete 4 seconds later!
- **Fix:** Shard **in-memory Redis GEO / H3 hexagonal grids** by city/region. Each driver entry takes ~64 bytes → 1M drivers fit in **< 100 MB RAM**!

### 2. Geospatial Indexing (Geohash / H3 Hexagons)
- Divide the map into **Uber H3 hexagonal cells** (every neighbor is equidistant — unlike squares/Geohashes where diagonal corners are farther away).
- Finding nearby drivers = look up the rider's H3 cell + its 6 surrounding ring cells (k-ring = 1) in O(1), then rank the top 10 candidates by actual road ETA from a Routing Service (OSRM/Valhalla).

### 3. Preventing Double-Booking a Driver (Atomic TTL Lock)
- Two riders 200m apart both request a ride at the same millisecond and both see Driver #42 as the closest driver.
- **Fix:** Before sending the 15-second ride offer push to Driver #42, atomically claim \`SET driver:lock:42 {tripId} NX EX 15\` in Redis. Only the winning dispatch sends the offer; the loser immediately tries the next-closest driver.

### 4. How to Implement Redis GEO + Atomic Driver Lock in Your Project
\`\`\`ts
// 1. Ingest driver GPS ping
await redis.geoadd(\`drivers:\${cityId}\`, lng, lat, driverId);
await redis.set(\`driver:alive:\${driverId}\`, "1", "EX", 15);

// 2. Find nearest drivers within 5km and atomically lock one for 15s offer
const nearby = await redis.georadius(\`drivers:\${cityId}\`, riderLng, riderLat, 5, "km", "ASC", "COUNT", 10);
for (const driverId of nearby) {
  const locked = await redis.set(\`driver:offer:\${driverId}\`, tripId, "NX", "EX", 15);
  if (locked) return driverId; // Safe to send ride offer!
}
\`\`\``,
        rubricFocus: [
          "In-memory geospatial indexing (H3 hexagons / Geohash / Redis GEO) sharded by city",
          "Handling 250k GPS writes/sec without hammering a relational DB",
          "Atomic TTL lock (SET NX EX) to prevent double-dispatching a driver",
          "Two-stage matching: fast spatial radius filter -> road-network ETA ranking",
        ],
      },
      referenceMd: `### Reference Architecture Summary
1. **Location Layer:** Ingest 4s driver pings into city-sharded in-memory Redis GEO / H3 spatial grids with 15s liveness TTLs.
2. **Matching:** Query rider's H3 cell + neighbors → rank top candidates by road ETA.
3. **Concurrency Safety:** Claim driver with atomic \`SET driver:offer:{id} {tripId} NX EX 15\` before sending offer.`,
    },
  },
  {
    slug: "c8-search-autocomplete",
    code: "C8",
    name: "Search Autocomplete (Typeahead)",
    description:
      "Design a sub-50ms search typeahead engine returning the top-5 query suggestions on every keystroke across 5B+ daily searches using precomputed Trie caches and async aggregation.",
    coreTradeoff:
      "Real-time Trie updates on every search (high lock contention, slow writes) vs. periodic batch/streaming Trie rebuilds (zero write contention on read path, ~5–15 min freshness lag)",
    invariaNote:
      "Pair this HLD case study with Invaria's runnable Search Autocomplete Mini-Build in `/projects` to implement the Trie + top-K logic in code.",
    orderIndex: 9,
    exercise: {
      slug: "hld-search-autocomplete",
      title: "Design a Search Autocomplete System",
      twinSlug: "hld-video-streaming",
      promptMd:
        "Design a **Search Autocomplete (Typeahead)** system (like Google Search or Amazon) that returns the **top 5 most popular query completions** within **< 50ms p99** as the user types each character.",
      payload: {
        kind: "hld",
        scaleTargets: [
          "100M DAU × ~5 searches × ~6 keystrokes = ~3B requests/day (~35k avg QPS, ~100k peak)",
          "p99 suggestion latency < 50ms",
          "Top-5 suggestions ranked by query frequency + recency",
          "Support trending spikes without blocking live reads",
        ],
        keyRequirements: [
          "Prefix lookup returning top-5 completions in O(prefix_length)",
          "Client-side debouncing (100–150ms) + browser/CDN caching for short prefixes",
          "Separate read path (immutable Trie snapshots) from write/analytics path",
          "Filter offensive/blocked terms before serving",
        ],
        prerequisites: [
          { code: "A4", slug: "a4-caching-and-cdns", title: "Caching & CDNs", why: "Cache top 1–2 character prefixes at browser/CDN edge to cut 60%+ of origin QPS." },
          { code: "A11", slug: "a11-storage-and-search-internals", title: "Storage & Search Internals", why: "Understand Tries with precomputed top-K lists at every node." },
          { code: "A8", slug: "a8-async-processing-and-queues", title: "Async Processing & Queues", why: "Aggregate search logs asynchronously and hot-swap Trie snapshots." },
        ],
        starterMermaid: `flowchart LR
  User["User Typing"] --> API["Typeahead API"]
  API --> Trie["In-Memory Trie Servers"]
  Logs["Search Logs"] --> Agg["Batch / Stream Aggregator"]
  Agg --> Trie`,
        referenceMermaid: `flowchart LR
  User["Browser (150ms Debounce + Local Cache)"] --> CDN["Edge CDN (1-2 char prefixes)"]
  CDN --> LB["Load Balancer"]
  LB --> TrieNodes["Sharded In-Memory Trie Fleet (Precomputed Top-5/node)"]
  SearchEvents["Search Query Logs (Sampled 1%)"] --> Kafka["Kafka"]
  Kafka --> Agg["Flink / Spark Frequency Aggregator"]
  Agg --> Builder["Trie Snapshot Builder + Filter"]
  Builder -.->|Atomic Blue/Green Swap| TrieNodes`,
        studyGuideMd: `### 1. Why Naive Trie Traversal Is Too Slow
- Walking the entire subtree under prefix \`"a"\` to find the top 5 queries visits millions of nodes on every keystroke!
- **Fix:** Store the **precomputed \`top5[]\` list directly on EVERY Trie node**. Now lookup for prefix \`"sys"\` takes **exactly 3 pointer hops (O(L))**, zero subtree traversal, **< 1ms** in RAM!

### 2. Read/Write Separation (Never Mutate Live Tries)
- Updating Trie frequencies on every search causes lock contention and memory fragmentation.
- **Fix:** Sample 1–5% of completed searches into Kafka → aggregate counts every 15 minutes (with exponential time decay so trending queries rise) → build a fresh immutable Trie snapshot offline → atomic pointer swap on Trie servers.

### 3. Cutting 80% of Server QPS Before It Hits Origin
1. **Client Debounce (150ms):** Don't fire an HTTP request on every 40ms keystroke.
2. **Browser \`Cache-Control: max-age=3600\`:** Typing \`"re"\`, backspacing, and retyping hits browser memory instantly.
3. **CDN Caching for 1–2 Char Prefixes:** \`"a"\`–\`"zz"\` (~700 keys) handle huge traffic and can be cached at Edge CDN for 10 minutes.

### 4. How to Implement O(L) Precomputed Top-K Trie in Your Project
\`\`\`ts
interface TrieNode {
  children: Map<string, TrieNode>;
  topK: Array<{ term: string; score: number }>; // Precomputed offline!
}

export function getSuggestions(root: TrieNode, prefix: string): string[] {
  let node: TrieNode | undefined = root;
  for (const ch of prefix.toLowerCase()) {
    node = node.children.get(ch);
    if (!node) return [];
  }
  return node.topK.map((x) => x.term); // O(prefix.length), zero subtree scan!
}
\`\`\``,
        rubricFocus: [
          "Precomputing top-K completions at every Trie node for O(prefix_length) reads",
          "Decoupled offline/streaming Trie snapshot rebuilds with atomic swap",
          "Client debouncing + browser/CDN caching for short prefixes",
          "Prefix-range sharding (e.g. a-c, d-f...) when the Trie outgrows one machine's RAM",
        ],
      },
      referenceMd: `### Reference Architecture Summary
1. **Data Structure:** In-memory Trie with precomputed \`top5\` cached at every node (O(L) lookup).
2. **Updates:** Sample search logs → aggregate with recency decay → build immutable Trie snapshot → atomic swap.
3. **Load Reduction:** Client 150ms debounce + browser cache + CDN caching for 1–2 char prefixes.`,
    },
  },
  {
    slug: "c9-distributed-kv",
    code: "C9",
    name: "Distributed Key-Value Store (Dynamo / Cassandra)",
    description:
      "Design a horizontally scalable, fault-tolerant key-value store with consistent hashing, tunable quorum consistency (W + R > N), hinted handoff, and LSM-tree storage.",
    coreTradeoff:
      "Strong Consistency (W + R > N quorums, higher tail latency) vs. Ultra-Low Latency & High Availability (W=1, R=1 with eventual consistency and conflict resolution)",
    invariaNote:
      "Understanding Dynamo/Cassandra internals unlocks almost every senior HLD interview because modern NoSQL databases are built directly on these 5 primitives.",
    orderIndex: 10,
    exercise: {
      slug: "hld-distributed-kv",
      title: "Design a Distributed Key-Value Store",
      twinSlug: "hld-task-scheduler",
      promptMd:
        "Design a **Distributed Key-Value Store** (like Amazon DynamoDB or Apache Cassandra) supporting `put(key, value)` and `get(key)` across hundreds of commodity nodes with no single point of failure, automatic rebalancing, and tunable consistency.",
      payload: {
        kind: "hld",
        scaleTargets: [
          "Store 100+ TB of key-value pairs across 100+ nodes",
          "Linear horizontal scaling when adding/removing nodes",
          "Survive simultaneous failure of up to 1–2 nodes per partition",
          "Tunable consistency per request (strong vs eventual)",
        ],
        keyRequirements: [
          "Partition data evenly with minimal key movement on node join/leave",
          "Replicate each key across N=3 distinct racks/AZs",
          "Support quorum reads/writes (W + R > N) and conflict resolution",
          "Detect node failures via gossip and repair diverged replicas",
        ],
        prerequisites: [
          { code: "A6", slug: "a6-replication-and-partitioning", title: "Replication & Sharding", why: "Consistent hashing with virtual nodes prevents hot shards and eases rebalancing." },
          { code: "A7", slug: "a7-consistency-and-cap", title: "Consistency & CAP", why: "Apply PACELC, quorum math (W + R > N), and vector clocks / LWW." },
          { code: "A11", slug: "a11-storage-and-search-internals", title: "Storage & Search Internals", why: "Write-ahead log (WAL) + MemTable + SSTables + Bloom filters on each node." },
        ],
        starterMermaid: `flowchart LR
  Client["Client"] --> Coord["Coordinator Node"]
  Coord --> N1["Replica 1 (AZ-a)"]
  Coord --> N2["Replica 2 (AZ-b)"]
  Coord --> N3["Replica 3 (AZ-c)"]`,
        referenceMermaid: `flowchart LR
  Client["Client"] --> Coord["Coordinator (Consistent Hash Ring + VNodes)"]
  Coord -->|W=2 Quorum Write| R1["Replica 1 (WAL + MemTable + SSTable)"]
  Coord -->|W=2 Quorum Write| R2["Replica 2 (WAL + MemTable + SSTable)"]
  Coord -.->|Node Down: Hinted Handoff| R3["Replica 3 (Temp Hint -> Anti-Entropy Merkle Sync)"]`,
        studyGuideMd: `### 1. The 5 Building Blocks of a Distributed KV Store
1. **Partitioning (Consistent Hashing + Virtual Nodes):** Hash both node IDs and keys onto a \`0..2^32-1\` ring. Assign each physical server **100–200 virtual nodes (vnodes)** so load stays balanced even with heterogeneous hardware, and adding a node only moves \`1/N\` of keys.
2. **Replication & Tunable Quorums (\`N, W, R\`):** Store every key on \`N = 3\` replicas (placed in different Availability Zones).
   - If \`W + R > N\` (e.g., \`N=3, W=2, R=2\`), every read overlaps with at least one replica that saw the latest write!
   - Want fast writes? Set \`W=1, R=3\`. Want fast reads? Set \`W=3, R=1\`.
3. **Failure Handling (Temporary vs. Permanent):**
   - **Temporary outage:** **Sloppy Quorum + Hinted Handoff** — write to a healthy stand-in node with a hint, and replay back once the original node recovers.
   - **Permanent drift:** **Read Repair** (fix stale replicas lazily during reads) + background **Anti-Entropy using Merkle Trees** (compare tree hashes to sync only differing key ranges).
4. **Failure Detection (Gossip Protocol):** Every node periodically exchanges heartbeat counters with 2–3 random peers — no single master/coordinator to fail.
5. **Single-Node Storage Engine (LSM-Tree):** Append to **WAL** (durability) → insert into sorted in-memory **MemTable** → flush to immutable **SSTables** on disk + **Bloom filters** to skip SSTables that don't contain the key.

### 2. How to Implement Quorum Read/Write Coordination in Your Project
\`\`\`ts
// Coordinator quorum write: succeed as soon as W replicas ACK
export async function quorumPut(replicas: ReplicaClient[], key: string, val: string, W: number) {
  const version = Date.now();
  let acks = 0;
  return new Promise<void>((resolve, reject) => {
    let failures = 0;
    for (const node of replicas) {
      node.put(key, val, version)
        .then(() => {
          acks++;
          if (acks === W) resolve();
        })
        .catch(() => {
          failures++;
          if (replicas.length - failures < W) reject(new Error("Quorum not met"));
        });
    }
  });
}
\`\`\``,
        rubricFocus: [
          "Consistent hashing ring with virtual nodes for balanced partitioning",
          "Tunable quorum math (W + R > N) and rack/AZ-aware replica placement",
          "Hinted handoff, read repair, and Merkle-tree anti-entropy sync",
          "Single-node LSM-tree engine (WAL + MemTable + SSTable + Bloom filter)",
        ],
      },
      referenceMd: `### Reference Architecture Summary
1. **Partitioning:** Consistent hashing with virtual nodes (vnodes).
2. **Consistency:** Leaderless replication (\`N=3\`) with tunable quorums (\`W=2, R=2\`) and vector clocks / LWW conflict resolution.
3. **Resilience:** Gossip failure detection, hinted handoff, read repair, and Merkle-tree anti-entropy.
4. **Storage:** Per-node WAL + MemTable + SSTables + Bloom filters.`,
    },
  },
  {
    slug: "c11-ticket-booking",
    code: "C11",
    name: "Ticket Booking & Seat Reservation (BookMyShow)",
    description:
      "Design a high-concurrency event ticketing platform handling 100k simultaneous fans fighting for 10,000 seats with 10-minute seat holds, virtual waiting rooms, and zero double-bookings.",
    coreTradeoff:
      "Strict Pessimistic/Distributed Locking (zero double-booking, lower concurrency per seat) vs. Optimistic Concurrency Control (higher throughput, retries on hot seats)",
    invariaNote:
      "Flash-sale ticketing is the ultimate test of A12 (Locking, Idempotency & Transactions) — every mistake immediately causes double-sold seats or phantom charges.",
    orderIndex: 11,
    exercise: {
      slug: "hld-ticket-booking",
      title: "Design a Ticket Booking System (Ticketmaster / BookMyShow)",
      twinSlug: "hld-ride-matching",
      promptMd:
        "Design a **Ticket Booking & Seat Reservation System** (like Ticketmaster or BookMyShow) where **100,000 users** try to buy **10,000 concert seats** at the exact same second.\n\nGuarantee **zero double-bookings**, hold selected seats for **10 minutes** during checkout (auto-releasing if payment is abandoned), and prevent the database from melting under flash-sale traffic.",
      payload: {
        kind: "hld",
        scaleTargets: [
          "100,000 concurrent users on a hot concert drop for 10,000 seats",
          "Strict invariant: a seat can NEVER be sold twice",
          "10-minute temporary seat hold during payment checkout",
          "Graceful waiting room / queue during viral drops",
        ],
        keyRequirements: [
          "Browse event seat map (available / held / booked) with low latency",
          "Temporarily lock selected seats for 10 minutes while user pays",
          "Confirm booking idempotently via payment webhook (no double charge)",
          "Automatically release expired seat holds back to inventory",
        ],
        prerequisites: [
          { code: "A12", slug: "a12-locking-idempotency-transactions", title: "Locking, Idempotency & Transactions", why: "Use Redis TTL seat holds + Postgres row-level atomic updates + idempotent payment webhooks." },
          { code: "A4", slug: "a4-caching-and-cdns", title: "Caching & CDNs", why: "Serve static venue layouts from CDN and fast seat availability from Redis." },
          { code: "A9", slug: "a9-reliability-and-rate-limiting", title: "Reliability & Rate Limiting", why: "Absorb 100k flash-sale bursts with a Virtual Waiting Room + rate limiting." },
        ],
        starterMermaid: `flowchart LR
  Fans["100k Fans"] --> WR["Virtual Waiting Room"]
  WR --> BookingAPI["Booking Service"]
  BookingAPI --> Lock["Redis Seat Lock (10m TTL)"]
  BookingAPI --> DB["Postgres (Orders & Seats)"]`,
        referenceMermaid: `flowchart LR
  Fans["100k Fans"] --> WR["Virtual Waiting Room (Token Queue)"]
  WR -->|Admitted Batch| BookingAPI["Booking Service"]
  BookingAPI -->|1. Atomic 10m Hold| RedisLock[("Redis: SET seat:{id} {userId} NX EX 600")]
  BookingAPI -->|2. Create Pending Order| DB[("Postgres (ACID Seats & Bookings)")]
  BookingAPI -->|3. Pay| PSP["Payment Gateway (Stripe)"]
  PSP -->|Idempotent Webhook| Webhook["Payment Webhook Handler"]
  Webhook -->|Verify Lock + Mark BOOKED| DB`,
        studyGuideMd: `### 1. Protecting the DB from 100k Flash-Sale Users (Virtual Waiting Room)
- If 100,000 users hit \`SELECT * FROM seats WHERE event_id = 1\` and click "Reserve" simultaneously, Postgres connection pools die immediately.
- **Fix:** Put a **Virtual Waiting Room** at the edge (Redis Queue / Cloudflare Waiting Room) that admits users in controlled batches (e.g., 2,000 active shoppers at a time) with a signed short-lived admission token.

### 2. Two-Phase Seat Reservation (10-Minute Hold + Zero Double-Booking)
1. **Hold Phase (Fast + Auto-Expiring):** Atomically claim every selected seat in Redis with a 10-minute TTL (\`SET hold:{eventId}:{seatId} {bookingId} NX EX 600\`, via Lua script so multi-seat holds are all-or-nothing!). If the user closes their browser, Redis expires the key automatically after 600s — zero cron lag!
2. **Confirm Phase (ACID Source of Truth):** When Stripe's payment webhook arrives (with an \`idempotency_key\`), run a **single ACID Postgres transaction**:
   \`\`\`sql
   UPDATE event_seats
   SET status = 'BOOKED', booking_id = $1
   WHERE event_id = $2 AND seat_id = ANY($3) AND status = 'AVAILABLE';
   \`\`\`
   Verify \`rowCount === requestedSeats.length\`. Even if a Redis lock expired 1ms before the webhook arrived, the Postgres \`WHERE status = 'AVAILABLE'\` check **mathematically prevents double-booking** (and triggers an automatic refund if another user already booked it).

### 3. How to Implement All-or-Nothing Multi-Seat Lock (Redis Lua)
\`\`\`lua
-- hold_seats.lua: atomically hold N seats for 600s, or fail if ANY seat is taken
local bookingId = ARGV[1]
local ttl = tonumber(ARGV[2])
for i = 1, #KEYS do
  if redis.call("EXISTS", KEYS[i]) == 1 then
    return 0 -- At least one seat is already held
  end
end
for i = 1, #KEYS do
  redis.call("SET", KEYS[i], bookingId, "EX", ttl)
end
return 1
\`\`\``,
        rubricFocus: [
          "Virtual Waiting Room to absorb 100k flash-sale bursts",
          "Atomic all-or-nothing 10-minute seat holds (Redis Lua TTL or DB hold_until)",
          "ACID Postgres conditional UPDATE (WHERE status = 'AVAILABLE') as final double-booking guard",
          "Idempotent payment webhook handling + automatic refund on expired hold edge case",
        ],
      },
      referenceMd: `### Reference Architecture Summary
1. **Burst Protection:** Virtual Waiting Room admits bounded batches to the seat picker.
2. **Temporary Hold:** Atomic Redis Lua script locks all requested seats for 600s (all-or-nothing, auto-expires).
3. **Final Commit:** Idempotent payment webhook runs an ACID Postgres \`UPDATE ... WHERE status = 'AVAILABLE'\` verifying all seats before marking \`BOOKED\`.`,
    },
  },
  {
    slug: "c12-task-scheduler",
    code: "C12",
    name: "Distributed Task Scheduler (Cron at Scale)",
    description:
      "Design a fault-tolerant distributed job scheduler executing millions of one-time and recurring cron jobs with leases, heartbeats, crash recovery, and idempotent execution.",
    coreTradeoff:
      "Polling relational DB with `FOR UPDATE SKIP LOCKED` (simple, strong consistency, bounded throughput) vs. time-bucketed sharded queues (massive scale, more operational complexity)",
    invariaNote:
      "Understanding leases, heartbeats, and `SKIP LOCKED` lets you build reliable background workers, billing crons, and reminder systems in any production backend.",
    orderIndex: 12,
    exercise: {
      slug: "hld-task-scheduler",
      title: "Design a Distributed Task Scheduler",
      twinSlug: "hld-distributed-kv",
      promptMd:
        "Design a **Distributed Task / Cron Scheduler** (like AWS EventBridge Scheduler, Temporal, or Airflow) that schedules **10M+ one-time and recurring jobs/day**, executes them within seconds of their due time, recovers automatically if a worker crashes mid-job, and prevents duplicate runs.",
      payload: {
        kind: "hld",
        scaleTargets: [
          "10M+ scheduled job executions per day (~115 avg/sec, ~10,000/sec burst at top of hour :00)",
          "Execution jitter < 2 seconds from scheduled trigger time",
          "Automatic recovery if a worker crashes mid-execution",
          "At-least-once delivery with idempotency keys for safe retries",
        ],
        keyRequirements: [
          "Submit one-time delayed jobs and recurring cron jobs",
          "Claim due jobs without two schedulers picking the same job",
          "Detect dead workers via visibility timeout / lease heartbeats",
          "Retry failed jobs with exponential backoff + Dead-Letter Queue (DLQ)",
        ],
        prerequisites: [
          { code: "A5", slug: "a5-databases-and-indexing", title: "Databases & Indexing", why: "Composite index on (status, next_run_at) + FOR UPDATE SKIP LOCKED." },
          { code: "A8", slug: "a8-async-processing-and-queues", title: "Async Processing & Queues", why: "Decouple due-job scanning from execution workers via queues + DLQ." },
          { code: "A12", slug: "a12-locking-idempotency-transactions", title: "Locking, Idempotency & Transactions", why: "Use leases/fencing tokens and idempotency keys to avoid duplicate side effects." },
        ],
        starterMermaid: `flowchart LR
  API["Schedule API"] --> JobDB[("Jobs DB (status, next_run_at)")]
  Poller["Scheduler Pollers"] --> JobDB
  Poller --> Queue["Execution Queue"]
  Queue --> Workers["Worker Fleet"]`,
        referenceMermaid: `flowchart LR
  API["Schedule API"] --> JobDB[("Sharded Jobs DB (time_bucket, next_run_at)")]
  Pollers["Stateless Pollers (SKIP LOCKED / Time Buckets)"] --> JobDB
  Pollers --> Queue["Kafka / SQS Execution Queue"]
  Queue --> Workers["Worker Fleet (Lease + Heartbeat)"]
  Workers -->|Success + Next Cron Run| JobDB
  Workers -.->|Crash -> Lease Expires| Pollers
  Workers -.->|Max Retries| DLQ["Dead-Letter Queue"]`,
        studyGuideMd: `### 1. The Top-of-Hour Spike Problem (\`00:00\`)
- Users schedule 90% of cron jobs on exact boundaries (\`0 * * * *\`, midnight UTC). Average load is 115 jobs/sec, but at \`00:00:00\` you get **10,000+ jobs due at the exact same second**.
- **Fix:** Add optional **jitter** (e.g., 0–30s random offset for non-exact crons) AND separate lightweight **Pollers** (which only scan due jobs and push IDs to Kafka/SQS) from horizontally autoscaled **Worker Pools** that actually execute the work.

### 2. Preventing Double-Claiming & Worker Crash Recovery (Leases)
- **Claiming Safely (Postgres \`FOR UPDATE SKIP LOCKED\`):** Multiple poller instances query the DB simultaneously without blocking each other — each poller atomically grabs a disjoint batch of 100 due jobs and sets \`status = 'RUNNING', lease_expires_at = NOW() + INTERVAL '60 seconds'\`.
- **Crash Recovery (Lease + Heartbeat):** While a worker executes a long job, it extends \`lease_expires_at\` every 20s (heartbeat). If the worker dies (OOM/pod kill), its lease expires automatically after 60s and the next poller re-claims and retries the job!
- **Idempotency:** Pass \`execution_id\` to the target service so a retried job after a crash never charges a customer twice.

### 3. How to Implement \`SKIP LOCKED\` Job Claiming in Your Project
\`\`\`sql
-- Atomic, lock-contention-free batch claim across N concurrent pollers
WITH due AS (
  SELECT id FROM scheduled_jobs
  WHERE status = 'PENDING' AND next_run_at <= NOW()
  ORDER BY next_run_at ASC
  LIMIT 100
  FOR UPDATE SKIP LOCKED
)
UPDATE scheduled_jobs j
SET status = 'RUNNING',
    lease_expires_at = NOW() + INTERVAL '60 seconds',
    attempts = attempts + 1
FROM due
WHERE j.id = due.id
RETURNING j.*;
\`\`\``,
        rubricFocus: [
          "Separating due-job pollers from execution workers via durable queues",
          "Disjoint job claiming (FOR UPDATE SKIP LOCKED or sharded time buckets)",
          "Lease expiration + worker heartbeats for automatic crash recovery",
          "Exponential backoff retries, DLQ, and idempotent execution_id",
        ],
      },
      referenceMd: `### Reference Architecture Summary
1. **Storage & Partitioning:** Index by \`(status, next_run_at)\` (or shard by minute \`time_bucket\`).
2. **Claiming:** Pollers claim disjoint batches via \`FOR UPDATE SKIP LOCKED\` and push to Kafka/SQS.
3. **Fault Tolerance:** Workers renew leases via heartbeats; crashed workers auto-recover when \`lease_expires_at\` passes; retries use backoff + DLQ + idempotency keys.`,
    },
  },
];
