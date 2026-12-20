import type { LldProblemSeed } from "./seed-lld";
import type { PatternSeed } from "./seed-patterns";

export interface ProjectPatternSeed extends PatternSeed {
  track: "project";
}

export interface ProjectSeed {
  slug: string;
  kind: "mini_build" | "capstone";
  track: "dsa" | "lld" | "hld";
  linkedPatternSlug: string;
  title: string;
  description: string;
  specMd: string;
  checklist: string[];
  problemSlug: string | null;
  referenceMd: string;
  orderIndex: number;
}

export const PROJECT_PATTERN: ProjectPatternSeed = {
  slug: "pattern-mini-builds",
  track: "project",
  name: "Pattern Mini-Builds",
  category: "Projects · Runnable Mini-Builds",
  description:
    "Apply core DSA patterns to real production-style components verified by hidden operation-sequence tests.",
  mentalModel:
    "Bridge algorithmic patterns directly into clean, stateful software modules — sliding windows become rate limiters, heaps become leaderboards, tries become autocomplete engines, and topological sort becomes dependency resolvers.",
  whenToUse:
    "After mastering a DSA pattern, complete its mini-build to lock in how the pattern is used in real backend systems.",
  templateJava: "// Open a specific Mini-Build problem to start coding.",
  templateTs: "// Open a specific Mini-Build problem to start coding.",
  templatePython: "# Open a specific Mini-Build problem to start coding.",
  orderIndex: 201,
};

export const MINI_BUILD_PROBLEMS: LldProblemSeed[] = [
  {
    slug: "project-sliding-window-limiter",
    patternSlug: "pattern-mini-builds",
    subPattern: "Sliding Window → Rate Limiter",
    leetcodeNumber: null,
    leetcodeUrl: null,
    title: "Sliding Window Log Rate Limiter",
    difficulty: "Medium",
    orderInPattern: 1,
    twinProblemSlug: "lld-rate-limiter",
    statementMd:
      "Build a per-user **Sliding Window Log Rate Limiter** — a real-world application of the **Sliding Window** pattern.\n\nImplement `SlidingWindowLimiter`:\n- `SlidingWindowLimiter(maxRequests, windowSeconds)`: Allows at most `maxRequests` accepted requests per user inside any sliding time window `(timestampSec - windowSeconds, timestampSec]` (exclusive of `timestampSec - windowSeconds`, inclusive of `timestampSec`).\n- `allow(userId, timestampSec)`: Evicts expired timestamps `<= timestampSec - windowSeconds` for `userId`. If the remaining count is `< maxRequests`, records `timestampSec` and returns `true`; otherwise returns `false` (rejected requests are NOT recorded).\n- `activeCount(userId, timestampSec)`: Evicts expired timestamps and returns how many accepted requests are currently inside the window for `userId`.",
    constraints: [
      "1 <= maxRequests <= 10^4",
      "1 <= windowSeconds <= 10^5",
      "Timestamps per user are non-decreasing integers.",
    ],
    examples: [
      {
        input: 'SlidingWindowLimiter(2, 10) → allow("u1", 1) → allow("u1", 5) → allow("u1", 10) → allow("u1", 11)',
        output: "[null, true, true, false, true]",
        explanation:
          "At t=10, window is (0, 10], which still contains t=1 and t=5 (full). At t=11, window is (1, 11], so t=1 expires and the request is allowed.",
      },
      {
        input: 'SlidingWindowLimiter(2, 5) → allow("a", 0) → allow("b", 0) → activeCount("a", 4) → activeCount("a", 5)',
        output: "[null, true, true, 1, 0]",
        explanation:
          "Users have isolated queues; at t=5, t=0 is <= 5 - 5 so it expires.",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Bridge",
        content:
          "Maintain a FIFO queue (deque) of accepted timestamps per `userId` — the exact same shrink-from-left mechanic as Sliding Window.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content:
          "Before checking capacity, pop from the front while `queue.peekFirst() <= timestampSec - windowSeconds`.",
      },
      {
        tier: 3,
        title: "Implementation Blueprint",
        content:
          "Store `Map<String, Deque<Integer>> logs`. Only push `timestampSec` onto the deque when the request is accepted.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class SlidingWindowLimiter {
    public SlidingWindowLimiter(int maxRequests, int windowSeconds) {
        // Initialize sliding window limiter
    }

    public boolean allow(String userId, int timestampSec) {
        return false;
    }

    public int activeCount(String userId, int timestampSec) {
        return 0;
    }
}`,
      typescript: `export class SlidingWindowLimiter {
  constructor(maxRequests: number, windowSeconds: number) {
    // Initialize sliding window limiter
  }

  allow(userId: string, timestampSec: number): boolean {
    return false;
  }

  activeCount(userId: string, timestampSec: number): number {
    return 0;
  }
}`,
      python: `class SlidingWindowLimiter:
    def __init__(self, max_requests: int, window_seconds: int):
        # Initialize sliding window limiter
        pass

    def allow(self, user_id: str, timestamp_sec: int) -> bool:
        return False

    def active_count(self, user_id: str, timestamp_sec: int) -> int:
        return 0`,
    },
    driverMeta: {
      mode: "class_ops",
      className: "SlidingWindowLimiter",
      functionName: "SlidingWindowLimiter",
      params: [],
      returnType: "boolean",
      constructorParams: ["int", "int"],
      methods: {
        allow: { params: ["string", "int"], returnType: "boolean" },
        activeCount: {
          pythonName: "active_count",
          params: ["string", "int"],
          returnType: "int",
        },
      },
    },
    testCases: [
      {
        id: "t1",
        label: "Exact boundary expiry",
        operations: ["SlidingWindowLimiter", "allow", "allow", "allow", "allow", "activeCount"],
        args: [[2, 10], ["u1", 1], ["u1", 5], ["u1", 10], ["u1", 11], ["u1", 11]],
        expected: [null, true, true, false, true, 2],
      },
      {
        id: "t2",
        label: "Per-user isolation & full expiry",
        operations: ["SlidingWindowLimiter", "allow", "allow", "activeCount", "activeCount"],
        args: [[2, 5], ["a", 0], ["b", 0], ["a", 4], ["a", 5]],
        expected: [null, true, true, 1, 0],
      },
      {
        id: "t3",
        label: "Rejected calls do not consume quota",
        operations: ["SlidingWindowLimiter", "allow", "allow", "allow", "allow", "activeCount"],
        args: [[1, 5], ["x", 0], ["x", 2], ["x", 4], ["x", 5], ["x", 5]],
        expected: [null, true, false, false, true, 1],
        isHidden: true,
      },
    ],
    timeComplexity: "O(1) amortized per request",
    spaceComplexity: "O(active users × maxRequests)",
    approachSummary:
      "Maintain a deque of accepted timestamps per user; evict entries `<= timestampSec - windowSeconds` from the front before checking `deque.size() < maxRequests`.",
  },
  {
    slug: "project-leaderboard",
    patternSlug: "pattern-mini-builds",
    subPattern: "Heaps / Top-K → Leaderboard",
    leetcodeNumber: null,
    leetcodeUrl: null,
    title: "Live Leaderboard Service",
    difficulty: "Easy",
    orderInPattern: 2,
    twinProblemSlug: "lld-lru-cache",
    statementMd:
      "Build a real-time **Leaderboard Service** — a practical application of the **Heaps & Top-K** pattern.\n\nImplement `Leaderboard`:\n- `Leaderboard()`: Initializes an empty leaderboard.\n- `addScore(playerId, score)`: Adds `score` to `playerId`'s cumulative total (creating the player if not yet present).\n- `topK(k)`: Returns the **sum of the top `k` players' scores** (if fewer than `k` players exist, sum all present players).\n- `reset(playerId)`: Resets `playerId`'s score to `0` (removes them from the active board).",
    constraints: [
      "1 <= score <= 10^5",
      "1 <= k <= 10^4",
      "At most 10^4 operations.",
    ],
    examples: [
      {
        input: 'Leaderboard() → addScore("p1", 73) → addScore("p2", 56) → addScore("p3", 39) → topK(2) → reset("p1") → topK(2)',
        output: "[null, null, null, null, 129, null, 95]",
        explanation:
          "Initially top 2 are 73 + 56 = 129. After resetting p1, top 2 are 56 + 39 = 95.",
      },
      {
        input: 'Leaderboard() → addScore("a", 10) → addScore("a", 25) → topK(1)',
        output: "[null, null, null, 35]",
        explanation:
          "Multiple addScore calls accumulate on the same player.",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Bridge",
        content:
          "Track each player's latest total in a hash map, and use a size-`k` min-heap during `topK(k)` to select the `k` largest scores in O(N log k).",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content:
          "Keep the min-heap size `<= k`: push each player's score and pop the smallest whenever `heap.size() > k`.",
      },
      {
        tier: 3,
        title: "Implementation Blueprint",
        content:
          "On `reset(playerId)`, delete `playerId` from the scores map so zeroed players don't linger.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class Leaderboard {
    public Leaderboard() {
        // Initialize leaderboard
    }

    public void addScore(String playerId, int score) {
    }

    public int topK(int k) {
        return 0;
    }

    public void reset(String playerId) {
    }
}`,
      typescript: `export class Leaderboard {
  constructor() {
    // Initialize leaderboard
  }

  addScore(playerId: string, score: number): void {}

  topK(k: number): number {
    return 0;
  }

  reset(playerId: string): void {}
}`,
      python: `class Leaderboard:
    def __init__(self):
        # Initialize leaderboard
        pass

    def add_score(self, player_id: str, score: int) -> None:
        pass

    def top_k(self, k: int) -> int:
        return 0

    def reset(self, player_id: str) -> None:
        pass`,
    },
    driverMeta: {
      mode: "class_ops",
      className: "Leaderboard",
      functionName: "Leaderboard",
      params: [],
      returnType: "int",
      constructorParams: [],
      methods: {
        addScore: {
          pythonName: "add_score",
          params: ["string", "int"],
          returnType: "void",
        },
        topK: {
          pythonName: "top_k",
          params: ["int"],
          returnType: "int",
        },
        reset: { params: ["string"], returnType: "void" },
      },
    },
    testCases: [
      {
        id: "t1",
        label: "Top-K & reset",
        operations: ["Leaderboard", "addScore", "addScore", "addScore", "topK", "reset", "topK"],
        args: [[], ["p1", 73], ["p2", 56], ["p3", 39], [2], ["p1"], [2]],
        expected: [null, null, null, null, 129, null, 95],
      },
      {
        id: "t2",
        label: "Cumulative scores & k larger than players",
        operations: ["Leaderboard", "addScore", "addScore", "addScore", "topK"],
        args: [[], ["a", 10], ["a", 25], ["b", 15], [5]],
        expected: [null, null, null, null, 50],
      },
      {
        id: "t3",
        label: "Reset and re-add",
        operations: ["Leaderboard", "addScore", "addScore", "reset", "addScore", "topK"],
        args: [[], ["u1", 100], ["u2", 40], ["u1"], ["u1", 50], [1]],
        expected: [null, null, null, null, null, 50],
        isHidden: true,
      },
    ],
    timeComplexity: "O(1) addScore/reset · O(N log k) topK",
    spaceComplexity: "O(N)",
    approachSummary:
      "Store `playerId -> totalScore` in a hash map and scan with a bounded min-heap of size `k` for `topK(k)`.",
  },
  {
    slug: "project-autocomplete",
    patternSlug: "pattern-mini-builds",
    subPattern: "Trie → Search Autocomplete",
    leetcodeNumber: null,
    leetcodeUrl: null,
    title: "Search Autocomplete Engine",
    difficulty: "Medium",
    orderInPattern: 3,
    twinProblemSlug: "lld-time-based-kv-store",
    statementMd:
      "Build a **Search Autocomplete Engine** — a real-world application of the **Trie (Prefix Tree)** pattern.\n\nImplement `AutocompleteEngine`:\n- `AutocompleteEngine()`: Initializes an empty prefix index.\n- `addQuery(query, weight)`: Adds `weight` to `query`'s cumulative popularity score (if `query` already exists, increment its weight by `weight`).\n- `suggest(prefix, limit)`: Returns up to `limit` queries starting with `prefix`, sorted by **highest weight first**, breaking ties **lexicographically ascending** (`\"a\"` before `\"b\"`). Returns an empty array if no query matches `prefix`.",
    constraints: [
      "1 <= query.length, prefix.length <= 50 (lowercase English letters and spaces).",
      "1 <= weight <= 10^4",
      "1 <= limit <= 20",
    ],
    examples: [
      {
        input: 'AutocompleteEngine() → addQuery("system", 5) → addQuery("sync", 8) → addQuery("syntax", 5) → suggest("sy", 2)',
        output: '[null, null, null, null, ["sync", "syntax"]]',
        explanation:
          "sync (8) ranks first; syntax (5) and system (5) tie on weight so lexicographically smaller \"syntax\" wins.",
      },
      {
        input: 'AutocompleteEngine() → addQuery("cache", 3) → addQuery("cache", 4) → addQuery("cap", 6) → suggest("ca", 2)',
        output: '[null, null, null, null, ["cache", "cap"]]',
        explanation:
          "cache accumulates weight 3 + 4 = 7, beating cap (6).",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Bridge",
        content:
          "Build a Trie where each node stores its children map plus either a `word -> weight` map at the prefix node or DFS collection from the prefix node.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content:
          "At every Trie node along `query`, updating `node.counts[query] += weight` makes `suggest(prefix, limit)` a single O(L) prefix walk + sort of matching candidates.",
      },
      {
        tier: 3,
        title: "Implementation Blueprint",
        content:
          "Sort matching entries by `(b.weight - a.weight) || a.word.compareTo(b.word)` and slice the first `limit` words.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class AutocompleteEngine {
    public AutocompleteEngine() {
        // Initialize Trie autocomplete engine
    }

    public void addQuery(String query, int weight) {
    }

    public String[] suggest(String prefix, int limit) {
        return new String[]{};
    }
}`,
      typescript: `export class AutocompleteEngine {
  constructor() {
    // Initialize Trie autocomplete engine
  }

  addQuery(query: string, weight: number): void {}

  suggest(prefix: string, limit: number): string[] {
    return [];
  }
}`,
      python: `class AutocompleteEngine:
    def __init__(self):
        # Initialize Trie autocomplete engine
        pass

    def add_query(self, query: str, weight: int) -> None:
        pass

    def suggest(self, prefix: str, limit: int) -> list[str]:
        return []`,
    },
    driverMeta: {
      mode: "class_ops",
      className: "AutocompleteEngine",
      functionName: "AutocompleteEngine",
      params: [],
      returnType: "string[]",
      constructorParams: [],
      methods: {
        addQuery: {
          pythonName: "add_query",
          params: ["string", "int"],
          returnType: "void",
        },
        suggest: {
          params: ["string", "int"],
          returnType: "string[]",
        },
      },
    },
    testCases: [
      {
        id: "t1",
        label: "Weight ranking & lexicographical tie-break",
        operations: ["AutocompleteEngine", "addQuery", "addQuery", "addQuery", "suggest"],
        args: [[], ["system", 5], ["sync", 8], ["syntax", 5], ["sy", 2]],
        expected: [null, null, null, null, ["sync", "syntax"]],
      },
      {
        id: "t2",
        label: "Cumulative weight & no match",
        operations: ["AutocompleteEngine", "addQuery", "addQuery", "addQuery", "suggest", "suggest"],
        args: [[], ["cache", 3], ["cache", 4], ["cap", 6], ["ca", 2], ["zz", 3]],
        expected: [null, null, null, null, ["cache", "cap"], []],
      },
      {
        id: "t3",
        label: "Limit larger than matches",
        operations: ["AutocompleteEngine", "addQuery", "addQuery", "suggest"],
        args: [[], ["redis", 10], ["raft", 10], ["r", 5]],
        expected: [null, null, null, ["raft", "redis"]],
        isHidden: true,
      },
    ],
    timeComplexity: "O(L) insert · O(L + M log M) suggest",
    spaceComplexity: "O(total characters across queries)",
    approachSummary:
      "Index queries in a Trie storing cumulative weights at terminal (or prefix) nodes; walk to `prefix` and rank matches by descending weight then ascending lexicographical order.",
  },
  {
    slug: "project-dep-resolver",
    patternSlug: "pattern-mini-builds",
    subPattern: "Topological Sort → Package Manager",
    leetcodeNumber: null,
    leetcodeUrl: null,
    title: "Package Dependency Resolver",
    difficulty: "Medium",
    orderInPattern: 4,
    twinProblemSlug: "lld-parking-lot",
    statementMd:
      "Build a deterministic **Package Dependency Resolver** — a real-world application of **Graphs & Topological Sort (Kahn's Algorithm)**.\n\nImplement `DependencyResolver`:\n- `DependencyResolver()`: Initializes an empty package graph.\n- `addPackage(pkg)`: Registers `pkg` in the graph (if not already registered).\n- `addDependency(pkg, dependsOn)`: Registers both packages and records that `pkg` depends on `dependsOn` (meaning `dependsOn` must be installed **before** `pkg`). Ignore duplicate edges.\n- `resolveOrder()`: Returns a valid installation order of all registered packages. Whenever multiple packages have zero remaining unmet dependencies, pick the **lexicographically smallest** package name first. If a **cycle** exists (no valid order), return an empty array `[]`.",
    constraints: [
      "1 <= number of packages <= 200",
      "Package names are non-empty lowercase alphanumeric strings.",
    ],
    examples: [
      {
        input: 'DependencyResolver() → addDependency("app", "core") → addDependency("core", "utils") → resolveOrder()',
        output: '[null, null, null, ["utils", "core", "app"]]',
        explanation:
          "utils has 0 dependencies, then core, then app.",
      },
      {
        input: 'DependencyResolver() → addDependency("a", "b") → addDependency("b", "a") → resolveOrder()',
        output: "[null, null, null, []]",
        explanation:
          "Circular dependency a <-> b cannot be resolved, so return [].",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Bridge",
        content:
          "Model `dependsOn -> pkg` as a directed edge and track each package's `inDegree` (number of unmet dependencies).",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content:
          "Use Kahn's algorithm with a **min-heap (PriorityQueue)** instead of a plain FIFO queue so ready packages are always emitted in lexicographical order.",
      },
      {
        tier: 3,
        title: "Implementation Blueprint",
        content:
          "Use a `Set` per adjacency list to ignore duplicate `addDependency` calls. At the end, if `result.size() < totalPackages`, a cycle exists → return `[]`.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class DependencyResolver {
    public DependencyResolver() {
        // Initialize dependency graph
    }

    public void addPackage(String pkg) {
    }

    public void addDependency(String pkg, String dependsOn) {
    }

    public String[] resolveOrder() {
        return new String[]{};
    }
}`,
      typescript: `export class DependencyResolver {
  constructor() {
    // Initialize dependency graph
  }

  addPackage(pkg: string): void {}

  addDependency(pkg: string, dependsOn: string): void {}

  resolveOrder(): string[] {
    return [];
  }
}`,
      python: `class DependencyResolver:
    def __init__(self):
        # Initialize dependency graph
        pass

    def add_package(self, pkg: str) -> None:
        pass

    def add_dependency(self, pkg: str, depends_on: str) -> None:
        pass

    def resolve_order(self) -> list[str]:
        return []`,
    },
    driverMeta: {
      mode: "class_ops",
      className: "DependencyResolver",
      functionName: "DependencyResolver",
      params: [],
      returnType: "string[]",
      constructorParams: [],
      methods: {
        addPackage: {
          pythonName: "add_package",
          params: ["string"],
          returnType: "void",
        },
        addDependency: {
          pythonName: "add_dependency",
          params: ["string", "string"],
          returnType: "void",
        },
        resolveOrder: {
          pythonName: "resolve_order",
          params: [],
          returnType: "string[]",
        },
      },
    },
    testCases: [
      {
        id: "t1",
        label: "Linear chain",
        operations: ["DependencyResolver", "addDependency", "addDependency", "resolveOrder"],
        args: [[], ["app", "core"], ["core", "utils"], []],
        expected: [null, null, null, ["utils", "core", "app"]],
      },
      {
        id: "t2",
        label: "Cycle detection",
        operations: ["DependencyResolver", "addDependency", "addDependency", "resolveOrder"],
        args: [[], ["a", "b"], ["b", "a"], []],
        expected: [null, null, null, []],
      },
      {
        id: "t3",
        label: "Diamond DAG + lexicographical tie-break + duplicate edge",
        operations: ["DependencyResolver", "addPackage", "addDependency", "addDependency", "addDependency", "addDependency", "resolveOrder"],
        args: [[], ["zebra"], ["web", "auth"], ["web", "api"], ["api", "db"], ["web", "auth"], []],
        expected: [null, null, null, null, null, null, ["auth", "db", "api", "web", "zebra"]],
        isHidden: true,
      },
    ],
    timeComplexity: "O((V + E) log V)",
    spaceComplexity: "O(V + E)",
    approachSummary:
      "Run Kahn's topological sort backed by a min-heap of zero-in-degree packages. Deduplicate edges with sets and detect cycles by checking `order.length === totalPackages`.",
  },
];

export const PROJECTS_SEED: ProjectSeed[] = [
  {
    slug: "mini-sliding-window-limiter",
    kind: "mini_build",
    track: "dsa",
    linkedPatternSlug: "sliding-window",
    title: "Sliding Window Log Rate Limiter",
    description:
      "Turn the Sliding Window pattern into a production-style per-user API rate limiter with exact boundary eviction.",
    specMd: `### Engineering Spec
API gateways protect downstream services by capping how many requests each user can make within a rolling time window.

Your goal is to implement \`SlidingWindowLimiter\` in Java, TypeScript, or Python and pass all hidden burst & boundary tests:
1. Track accepted request timestamps independently per \`userId\`.
2. Evict expired timestamps \`<= timestampSec - windowSeconds\` before checking quota.
3. Never count rejected requests toward the user's active window.
4. Support \`activeCount(userId, timestampSec)\` for observability / remaining-quota headers.`,
    checklist: [
      "Model per-user sliding timestamp deques",
      "Handle exact boundary expiry (timestamp - windowSeconds)",
      "Ensure rejected requests do not consume quota",
      "Pass all visible + hidden tests in the Invaria runner",
    ],
    problemSlug: "project-sliding-window-limiter",
    referenceMd:
      "In production distributed systems (like Redis-backed gateways), this exact Sliding Window Log algorithm is implemented using a Redis Sorted Set (`ZREMRANGEBYSCORE` + `ZCARD` + `ZADD`) wrapped in a Lua script for atomicity.",
    orderIndex: 1,
  },
  {
    slug: "mini-leaderboard-service",
    kind: "mini_build",
    track: "dsa",
    linkedPatternSlug: "heaps-priority-queue",
    title: "Live Leaderboard Service",
    description:
      "Apply Heaps / Top-K to build a stateful gaming & contest leaderboard supporting cumulative scoring, Top-K queries, and resets.",
    specMd: `### Engineering Spec
Real-time leaderboards power coding contests, games, and sales dashboards.

Your goal is to implement \`Leaderboard\` and pass all hidden tests:
1. Accumulate scores per \`playerId\` across multiple \`addScore\` calls.
2. Compute \`topK(k)\` efficiently using a bounded min-heap of size \`k\`.
3. Handle \`reset(playerId)\` cleanly so reset players no longer pollute Top-K.`,
    checklist: [
      "Store cumulative player scores in an O(1) hash map",
      "Compute topK(k) using a size-k min-heap",
      "Handle k larger than total active players",
      "Pass all visible + hidden tests in the Invaria runner",
    ],
    problemSlug: "project-leaderboard",
    referenceMd:
      "At millions of players, production leaderboards move from an in-memory heap to Redis Sorted Sets (`ZINCRBY`, `ZREVRANGE`, `ZREM`) or approximate bucketed histograms.",
    orderIndex: 2,
  },
  {
    slug: "mini-search-autocomplete",
    kind: "mini_build",
    track: "dsa",
    linkedPatternSlug: "tries",
    title: "Search Autocomplete Engine",
    description:
      "Turn Tries into a weighted typeahead search engine with frequency ranking and deterministic tie-breaking.",
    specMd: `### Engineering Spec
Every search bar (Google, Amazon, VS Code) relies on prefix indexing plus popularity ranking.

Your goal is to implement \`AutocompleteEngine\` and pass all hidden tests:
1. Accumulate query popularity weights across repeated \`addQuery\` calls.
2. Index queries in a Trie so prefix lookups avoid scanning unrelated words.
3. Return up to \`limit\` suggestions ranked by descending weight, breaking ties lexicographically ascending.`,
    checklist: [
      "Build a clean Trie node structure",
      "Accumulate weights on repeated queries",
      "Rank by weight descending, then lexicographically ascending",
      "Pass all visible + hidden tests in the Invaria runner",
    ],
    problemSlug: "project-autocomplete",
    referenceMd:
      "In large-scale HLD (Case Study C8), hot Trie nodes cache their precomputed Top-K list directly at the node so `suggest()` becomes O(prefix length) with zero sorting at query time.",
    orderIndex: 3,
  },
  {
    slug: "mini-dependency-resolver",
    kind: "mini_build",
    track: "dsa",
    linkedPatternSlug: "graphs-dfs-bfs",
    title: "Package Dependency Resolver",
    description:
      "Apply Graphs & Kahn's Topological Sort to build a deterministic npm/Cargo-style dependency resolver with cycle detection.",
    specMd: `### Engineering Spec
Build tools and package managers (npm, Cargo, Bazel, Make) must install dependencies in a valid order and fail fast on circular dependencies.

Your goal is to implement \`DependencyResolver\` and pass all hidden tests:
1. Deduplicate repeated dependency edges cleanly.
2. Run Kahn's Topological Sort backed by a min-heap so independent packages resolve in deterministic lexicographical order.
3. Detect circular dependencies and return \`[]\` when no valid install order exists.`,
    checklist: [
      "Deduplicate directed dependency edges",
      "Track in-degrees accurately for every registered package",
      "Use a min-heap for deterministic lexicographical tie-breaking",
      "Detect cycles and pass all visible + hidden tests in the Invaria runner",
    ],
    problemSlug: "project-dep-resolver",
    referenceMd:
      "Real package managers layer semantic version constraint solving (SAT/PubGrub) on top of this exact DAG topological sort + cycle detection core.",
    orderIndex: 4,
  },
  {
    slug: "capstone-in-memory-kv-store",
    kind: "capstone",
    track: "lld",
    linkedPatternSlug: "classic-data-structure-designs",
    title: "Capstone: In-Memory KV Store (TTL + LRU + Snapshots)",
    description:
      "Build your own Redis-inspired in-memory key-value engine with O(1) LRU eviction, per-key TTL expiration, Write-Ahead Logging (WAL), and snapshot recovery.",
    specMd: `### Capstone Specification (DSA + LLD Track)
Combine Hash Maps, Doubly Linked Lists, Min-Heaps, and OOP/Concurrency design to build a real local key-value engine in **Java, TypeScript, Go, or Python**.

### Core Architecture Requirements
1. **O(1) Core Operations:** \`SET key value [EX seconds]\`, \`GET key\`, \`DEL key\`, \`TTL key\`.
2. **Bounded Memory with LRU Eviction:** Configurable \`maxKeys\` capacity evicting the least-recently-used key in O(1) when full.
3. **Dual Expiration Strategy:** Lazy expiration on \`GET\` plus a periodic active background sweep (sampling expired keys like Redis).
4. **Durability (WAL / Snapshot):** Append mutations to an Append-Only File (AOF/WAL) and replay on startup so committed keys survive restarts.
5. **Thread Safety & Tests:** Protect shared state cleanly and include an automated test suite verifying eviction, expiry, and crash recovery.`,
    checklist: [
      "Implement O(1) GET / SET / DEL with HashMap + Doubly Linked List LRU eviction",
      "Support per-key TTL with both lazy expiry on read and active background cleanup",
      "Persist mutations to a Write-Ahead Log (AOF) and replay cleanly on restart",
      "Add thread-safety (locks/mutex) and a concurrent read/write stress test",
      "Push to a public GitHub repo with architecture README and benchmarks",
    ],
    problemSlug: null,
    referenceMd:
      "Real Redis uses a single-threaded event loop (eliminating lock contention), probabilistic 20-key active TTL sampling every 100ms, copy-on-write `fork()` RDB snapshots, and AOF log compaction (`BGREWRITEAOF`).",
    orderIndex: 5,
  },
  {
    slug: "capstone-url-shortener-prod",
    kind: "capstone",
    track: "hld",
    linkedPatternSlug: "c1-url-shortener",
    title: "Capstone: Production URL Shortener (Free-Tier Stack)",
    description:
      "Build and deploy an end-to-end URL shortener with Base62 key generation, Redis cache-aside + negative caching, rate limiting, and async click analytics.",
    specMd: `### Capstone Specification (HLD Track)
Take **C1 (URL Shortener)** and **C2 (Rate Limiter)** from whiteboard to live production using **100% free tiers** (e.g., Next.js/Vercel + Render/Railway + Turso/Neon Postgres + Upstash Redis).

### Core Architecture Requirements
1. **Collision-Free Short Codes:** Base62-encoded numeric IDs (range allocator or Snowflake) — zero collision retries.
2. **Sub-20ms Redirect Path:** Check Redis cache first, fall back to DB, and apply short-TTL negative caching (\`__404__\`) to stop 404 bot storms.
3. **Abuse Protection:** Enforce per-IP sliding-window or token-bucket rate limiting on \`POST /api/shorten\` returning HTTP \`429\` + \`Retry-After\`.
4. **Decoupled Click Analytics:** Record click counts asynchronously without blocking the \`302\` redirect response.
5. **Observability & Docs:** Include a Mermaid architecture diagram, load-test numbers (k6 / autocannon), and trade-off notes in your \`README.md\`.`,
    checklist: [
      "Implement collision-free Base62 short code generation + custom alias support",
      "Add Redis cache-aside with negative caching for 404 protection",
      "Enforce per-IP rate limiting on link creation with HTTP 429 headers",
      "Decouple click analytics from the redirect critical path",
      "Deploy on free tiers and publish README with architecture diagram + load test results",
    ],
    problemSlug: null,
    referenceMd:
      "At global scale, add an in-process L1 LRU cache (30s TTL) for viral hot keys, shard the primary URL table by `HASH(short_code)`, and stream click events through Kafka into ClickHouse rollups.",
    orderIndex: 6,
  },
  {
    slug: "capstone-realtime-chat",
    kind: "capstone",
    track: "hld",
    linkedPatternSlug: "c4-chat-system",
    title: "Capstone: Real-Time Chat with WebSockets & Presence",
    description:
      "Build a multi-room real-time chat app with persistent WebSockets, Redis Pub/Sub fan-out, cursor-paginated message history, and heartbeat presence.",
    specMd: `### Capstone Specification (HLD Track)
Bring **C4 (Real-Time Chat)** to life as a working full-stack application supporting multiple rooms, live online presence, and reconnect sync.

### Core Architecture Requirements
1. **Persistent WebSocket Server:** Authenticate connections, join/leave rooms, and broadcast messages in real time.
2. **Horizontal Scaling via Redis Pub/Sub:** Route messages across multiple server instances using Redis Pub/Sub instead of in-memory room maps alone.
3. **Ordered Durable History:** Persist messages with monotonic/Snowflake IDs and load older history with **cursor pagination** (\`before_id\`), never \`OFFSET\`.
4. **Heartbeat Presence & Reconnect Jitter:** Maintain online status via 30s heartbeats + 45s Redis TTL, and reconnect clients with exponential backoff + jitter.`,
    checklist: [
      "Build WebSocket server supporting 1-on-1 and multi-user chat rooms",
      "Wire Redis Pub/Sub so two server instances can deliver messages across sockets",
      "Persist ordered messages and implement cursor-based history pagination",
      "Implement heartbeat presence with Redis TTL and client reconnect jitter",
      "Publish public GitHub repo with setup instructions and architecture diagram",
    ],
    problemSlug: null,
    referenceMd:
      "Production messaging platforms (WhatsApp, Discord) isolate stateful WebSocket gateways from stateless message services, partition message history by `(channel_id, message_id DESC)` in ScyllaDB/Cassandra, and fall back to APNs/FCM push notifications for offline users.",
    orderIndex: 7,
  },
];
