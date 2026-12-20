import fs from "node:fs";
import path from "node:path";

interface VideoCandidate {
  videoId: string;
  title: string;
  channel: string;
}

const DESIGN_RESOURCES_PATH = path.resolve(
  process.cwd(),
  "src/data/design-resources.json"
);
const PROBLEM_VIDEOS_PATH = path.resolve(
  process.cwd(),
  "src/data/problem-videos.json"
);

const DESIGN_CHANNELS: Array<{ match: RegExp; weight: number }> = [
  { match: /bytebytego/i, weight: 100 },
  { match: /gaurav\s*sen/i, weight: 98 },
  { match: /hussein\s*nasser/i, weight: 95 },
  { match: /arpit\s*bhayani/i, weight: 92 },
  { match: /hello\s*interview/i, weight: 90 },
  { match: /martin\s*kleppmann/i, weight: 90 },
  { match: /concept\s*(&&|&|and)\s*coding|shrayansh/i, weight: 88 },
  { match: /jordan\s*has\s*no\s*life/i, weight: 85 },
  { match: /neetcode/i, weight: 85 },
  { match: /take\s*u\s*forward|striver/i, weight: 85 },
  { match: /nikhil\s*lohia/i, weight: 82 },
  { match: /ibm\s*technology|fireship|system\s*design\s*fight\s*club|exponent/i, weight: 70 },
];

async function verifyEmbeddable(videoId: string): Promise<boolean> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&format=json`,
      { signal: AbortSignal.timeout(8000) }
    );
    return res.ok;
  } catch {
    return false;
  }
}

async function searchYouTubeHtml(query: string): Promise<VideoCandidate[]> {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
    },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) return [];

  const html = await res.text();
  const match = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
  if (!match) return [];

  const results: VideoCandidate[] = [];
  const seen = new Set<string>();
  try {
    const data = JSON.parse(match[1]) as Record<string, unknown>;
    const stack: unknown[] = [data];
    while (stack.length > 0 && results.length < 15) {
      const node = stack.pop();
      if (!node || typeof node !== "object") continue;
      if (Array.isArray(node)) {
        for (let i = node.length - 1; i >= 0; i--) stack.push(node[i]);
        continue;
      }
      const obj = node as Record<string, unknown>;
      if (obj.videoRenderer && typeof obj.videoRenderer === "object") {
        const vr = obj.videoRenderer as {
          videoId?: string;
          title?: { runs?: Array<{ text?: string }> };
          ownerText?: { runs?: Array<{ text?: string }> };
        };
        const videoId = vr.videoId;
        const title = vr.title?.runs?.map((r) => r.text ?? "").join("").trim();
        const channel = vr.ownerText?.runs?.map((r) => r.text ?? "").join("").trim();
        if (
          videoId &&
          /^[A-Za-z0-9_-]{11}$/.test(videoId) &&
          !seen.has(videoId) &&
          title &&
          channel
        ) {
          seen.add(videoId);
          results.push({ videoId, title, channel });
        }
        continue;
      }
      for (const val of Object.values(obj)) {
        if (val && typeof val === "object") stack.push(val);
      }
    }
  } catch {
    return [];
  }
  return results;
}

function score(c: VideoCandidate, keywords: string[]): number {
  const tl = c.title.toLowerCase();
  const matched = keywords.filter((k) => tl.includes(k.toLowerCase())).length;
  if (matched === 0) return -1;
  let s = matched * 20;
  for (const ch of DESIGN_CHANNELS) {
    if (ch.match.test(c.channel)) {
      s += ch.weight;
      break;
    }
  }
  return s;
}

async function resolveTopVideos(
  queries: string[],
  keywords: string[],
  count: number
): Promise<VideoCandidate[]> {
  const pool = new Map<string, { c: VideoCandidate; s: number }>();
  for (const q of queries) {
    const found = await searchYouTubeHtml(q);
    for (const c of found) {
      const sc = score(c, keywords);
      if (sc > 0 && (!pool.has(c.videoId) || pool.get(c.videoId)!.s < sc)) {
        pool.set(c.videoId, { c, s: sc });
      }
    }
  }

  const ranked = Array.from(pool.values()).sort((a, b) => b.s - a.s);
  const picked: VideoCandidate[] = [];
  const usedChannels = new Set<string>();

  for (const item of ranked) {
    if (picked.length >= count) break;
    // Prefer channel diversity when picking 2 videos
    if (count > 1 && usedChannels.has(item.c.channel) && picked.length < count) {
      continue;
    }
    const ok = await verifyEmbeddable(item.c.videoId);
    if (ok) {
      picked.push(item.c);
      usedChannels.add(item.c.channel);
    }
  }

  // Fallback if channel-diversity skipped valid videos
  if (picked.length < count) {
    for (const item of ranked) {
      if (picked.length >= count) break;
      if (picked.some((p) => p.videoId === item.c.videoId)) continue;
      if (await verifyEmbeddable(item.c.videoId)) {
        picked.push(item.c);
      }
    }
  }

  return picked;
}

const MODULE_QUERIES: Record<string, { queries: string[]; keywords: string[] }> = {
  "a1-how-the-web-works": {
    queries: [
      "ByteByteGo REST GraphQL gRPC WebSockets",
      "Hussein Nasser HTTP TCP UDP WebSockets",
    ],
    keywords: ["http", "tcp", "udp", "websocket", "grpc", "rest", "api"],
  },
  "a2-back-of-envelope-estimation": {
    queries: [
      "ByteByteGo back of the envelope estimation",
      "Gaurav Sen capacity estimation system design",
    ],
    keywords: ["estimation", "envelope", "capacity", "scale", "qps"],
  },
  "a3-scaling-and-load-balancing": {
    queries: [
      "ByteByteGo load balancing algorithms",
      "Gaurav Sen load balancer system design",
      "Hussein Nasser Layer 4 vs Layer 7 load balancer",
    ],
    keywords: ["load balanc", "layer 4", "layer 7", "scaling"],
  },
  "a4-caching-and-cdns": {
    queries: [
      "ByteByteGo caching strategies",
      "Gaurav Sen caching system design",
    ],
    keywords: ["cach", "cdn", "redis"],
  },
  "a5-databases-and-indexing": {
    queries: [
      "Hussein Nasser database indexing explained",
      "ByteByteGo how to choose the right database SQL NoSQL",
    ],
    keywords: ["database", "index", "sql", "nosql", "b-tree"],
  },
  "a6-replication-and-partitioning": {
    queries: [
      "Gaurav Sen consistent hashing",
      "ByteByteGo consistent hashing",
      "Gaurav Sen database sharding",
    ],
    keywords: ["sharding", "consistent hashing", "replication", "partition"],
  },
  "a7-consistency-and-cap": {
    queries: [
      "Gaurav Sen CAP theorem",
      "Martin Kleppmann distributed systems consistency",
      "ByteByteGo CAP theorem",
    ],
    keywords: ["cap", "consistency", "quorum", "distributed"],
  },
  "a8-async-processing-and-queues": {
    queries: [
      "ByteByteGo message queue kafka",
      "Gaurav Sen message queue system design",
    ],
    keywords: ["queue", "kafka", "message", "async", "event"],
  },
  "a9-reliability-and-rate-limiting": {
    queries: [
      "ByteByteGo rate limiter",
      "Gaurav Sen rate limiting system design",
    ],
    keywords: ["rate limit", "token bucket", "circuit breaker", "retry"],
  },
  "a10-observability-and-security": {
    queries: [
      "ByteByteGo observability logging metrics tracing",
      "ByteByteGo OAuth JWT session authentication",
    ],
    keywords: ["observability", "logging", "tracing", "jwt", "oauth", "auth", "security"],
  },
  "a11-storage-and-search-internals": {
    queries: [
      "ByteByteGo LSM tree",
      "Hussein Nasser B-tree vs LSM tree",
      "Arpit Bhayani bloom filter",
    ],
    keywords: ["lsm", "b-tree", "bloom", "wal", "inverted", "storage"],
  },
  "a12-locking-idempotency-transactions": {
    queries: [
      "ByteByteGo idempotency",
      "ByteByteGo saga pattern distributed transactions",
      "Arpit Bhayani optimistic pessimistic locking",
    ],
    keywords: ["lock", "idempotenc", "saga", "outbox", "transaction", "concurrency"],
  },
};

const LLD_PROBLEM_QUERIES: Record<string, { queries: string[]; keywords: string[] }> = {
  "lld-lru-cache": {
    queries: ["Striver LRU Cache", "NeetCode LRU Cache 146"],
    keywords: ["lru", "cache", "146"],
  },
  "lld-lfu-cache": {
    queries: ["Striver LFU Cache", "NeetCode LFU Cache 460"],
    keywords: ["lfu", "cache", "460"],
  },
  "lld-min-stack": {
    queries: ["Striver Min Stack", "NeetCode Min Stack 155"],
    keywords: ["min stack", "155"],
  },
  "lld-time-based-kv-store": {
    queries: ["NeetCode Time Based Key Value Store 981"],
    keywords: ["time based", "key", "981"],
  },
  "lld-parking-lot": {
    queries: ["Concept and Coding Parking Lot LLD", "Gaurav Sen Parking Lot low level design"],
    keywords: ["parking lot"],
  },
  "lld-rate-limiter": {
    queries: ["Concept and Coding Rate Limiter LLD", "ByteByteGo Rate Limiter"],
    keywords: ["rate limit"],
  },
  "lld-vending-machine": {
    queries: ["Concept and Coding Vending Machine LLD", "Design Vending Machine low level design"],
    keywords: ["vending machine"],
  },
  "lld-splitwise": {
    queries: ["Concept and Coding Splitwise LLD", "Design Splitwise low level design"],
    keywords: ["splitwise"],
  },
  "project-sliding-window-limiter": {
    queries: ["ByteByteGo sliding window rate limiter", "Rate Limiter sliding window log"],
    keywords: ["rate limit", "sliding window"],
  },
  "project-leaderboard": {
    queries: ["Design Leaderboard system design", "LeetCode Design A Leaderboard 1244"],
    keywords: ["leaderboard"],
  },
  "project-autocomplete": {
    queries: ["ByteByteGo search autocomplete", "NeetCode Design Search Autocomplete"],
    keywords: ["autocomplete", "typeahead", "trie"],
  },
  "project-dep-resolver": {
    queries: ["Striver Kahn algorithm topological sort", "NeetCode Course Schedule topological sort"],
    keywords: ["topological", "kahn", "dependency"],
  },
};

async function main() {
  const designResources = JSON.parse(
    fs.readFileSync(DESIGN_RESOURCES_PATH, "utf8")
  ) as Record<
    string,
    {
      videos: Array<{
        title: string;
        channel: string;
        searchQuery: string;
        videoId?: string;
      }>;
      reading: Array<{ title: string; url: string; source: string }>;
    }
  >;

  console.log("Resolving & verifying Fundamentals (A1-A12) YouTube lectures...");
  for (const [slug, cfg] of Object.entries(MODULE_QUERIES)) {
    const videos = await resolveTopVideos(cfg.queries, cfg.keywords, 2);
    if (videos.length > 0 && designResources[slug]) {
      designResources[slug].videos = videos.map((v) => ({
        title: v.title,
        channel: v.channel,
        searchQuery: cfg.queries[0],
        videoId: v.videoId,
      }));
      console.log(
        `  [OK] ${slug}: ${videos.map((v) => `${v.channel} (${v.videoId})`).join(" | ")}`
      );
    } else {
      console.log(`  [MISS] ${slug}`);
    }
  }

  fs.writeFileSync(
    DESIGN_RESOURCES_PATH,
    JSON.stringify(designResources, null, 2) + "\n",
    "utf8"
  );

  const problemVideos = JSON.parse(
    fs.readFileSync(PROBLEM_VIDEOS_PATH, "utf8")
  ) as Record<string, { videoId: string; title: string; channel: string }>;

  console.log("\nResolving & verifying LLD + Mini-Build YouTube videos...");
  for (const [slug, cfg] of Object.entries(LLD_PROBLEM_QUERIES)) {
    const videos = await resolveTopVideos(cfg.queries, cfg.keywords, 1);
    if (videos.length > 0) {
      problemVideos[slug] = videos[0];
      console.log(
        `  [OK] ${slug}: ${videos[0].channel} — ${videos[0].title} (${videos[0].videoId})`
      );
    } else {
      console.log(`  [MISS] ${slug}`);
    }
  }

  fs.writeFileSync(
    PROBLEM_VIDEOS_PATH,
    JSON.stringify(problemVideos, null, 2) + "\n",
    "utf8"
  );
  console.log("\nDone! All verified video IDs saved.");
}

main();
