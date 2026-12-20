import type {
  Difficulty,
  DriverMeta,
  ExampleItem,
  HintItem,
  StarterCodeMap,
  TestCase,
} from "../src/types/dsa";
import type { PatternSeed } from "./seed-patterns";

export interface LldPatternSeed extends PatternSeed {
  track: "lld";
}

export interface LldProblemSeed {
  slug: string;
  patternSlug: string;
  subPattern: string;
  leetcodeNumber: number | null;
  leetcodeUrl: string | null;
  title: string;
  difficulty: Difficulty;
  orderInPattern: number;
  twinProblemSlug: string | null;
  statementMd: string;
  constraints: string[];
  examples: ExampleItem[];
  hints: HintItem[];
  starterCode: StarterCodeMap;
  testCases: TestCase[];
  driverMeta: DriverMeta;
  timeComplexity: string;
  spaceComplexity: string;
  approachSummary: string;
}

export const LLD_PATTERNS: LldPatternSeed[] = [
  {
    slug: "lld-data-structures",
    track: "lld",
    name: "Classic Data-Structure Designs",
    category: "Low-Level Design · B6",
    description:
      "Design stateful in-memory data structures with strict time and space invariants — combining hash maps, doubly-linked lists, monotonic stacks, and binary search.",
    mentalModel:
      "Separate O(1) lookup from O(1) ordering. Pair a hash map (key -> node/entry) with an ordering structure (doubly-linked list, frequency buckets, or sorted timestamps) and preserve the invariant on every mutation.",
    whenToUse:
      "Caches with eviction policies (LRU/LFU), auxiliary-invariant stacks/queues, versioned key-value stores, and custom indexes.",
    templateJava: `import java.util.*;

class CustomStore {
    private final Map<Integer, Node> index = new HashMap<>();
    private final Node head = new Node(0, 0);
    private final Node tail = new Node(0, 0);

    public CustomStore() {
        head.next = tail;
        tail.prev = head;
    }

    private void remove(Node node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    private void insertFront(Node node) {
        node.next = head.next;
        node.prev = head;
        head.next.prev = node;
        head.next = node;
    }
}`,
    templateTs: `class Node {
  constructor(
    public key: number,
    public val: number,
    public prev: Node | null = null,
    public next: Node | null = null
  ) {}
}

export class CustomStore {
  private index = new Map<number, Node>();
  private head = new Node(0, 0);
  private tail = new Node(0, 0);

  constructor() {
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }
}`,
    templatePython: `class Node:
    def __init__(self, key: int = 0, val: int = 0):
        self.key = key
        self.val = val
        self.prev = None
        self.next = None

class CustomStore:
    def __init__(self):
        self.index = {}
        self.head = Node()
        self.tail = Node()
        self.head.next = self.tail
        self.tail.prev = self.head`,
    orderIndex: 101,
  },
  {
    slug: "lld-machine-coding",
    track: "lld",
    name: "Machine Coding Systems",
    category: "Low-Level Design · B8",
    description:
      "Build clean, extensible object-oriented components for real-world software systems — resource allocators, rate limiters, state machines, and ledger engines.",
    mentalModel:
      "Model entities, state transitions, and invariants explicitly before writing code. Keep validation, state mutation, and query logic cleanly separated so edge cases (duplicates, empty states, boundary limits) cannot corrupt state.",
    whenToUse:
      "LLD and machine-coding interview rounds: parking lots, rate limiters, vending machines, expense splitters, elevators, and booking engines.",
    templateJava: `import java.util.*;

class StatefulService {
    private final Map<String, Integer> state = new HashMap<>();

    public boolean transition(String id, int delta) {
        int current = state.getOrDefault(id, 0);
        if (current + delta < 0) return false;
        state.put(id, current + delta);
        return true;
    }
}`,
    templateTs: `export class StatefulService {
  private state = new Map<string, number>();

  transition(id: string, delta: number): boolean {
    const current = this.state.get(id) ?? 0;
    if (current + delta < 0) return false;
    this.state.set(id, current + delta);
    return true;
  }
}`,
    templatePython: `class StatefulService:
    def __init__(self):
        self.state: dict[str, int] = {}

    def transition(self, item_id: str, delta: int) -> bool:
        current = self.state.get(item_id, 0)
        if current + delta < 0:
            return False
        self.state[item_id] = current + delta
        return True`,
    orderIndex: 102,
  },
];

export const LLD_PROBLEMS: LldProblemSeed[] = [
  // ==================== B6: CLASSIC DATA-STRUCTURE DESIGNS (4) ====================
  {
    slug: "lld-lru-cache",
    patternSlug: "lld-data-structures",
    subPattern: "Hash Map + Doubly Linked List",
    leetcodeNumber: 146,
    leetcodeUrl: "https://leetcode.com/problems/lru-cache/",
    title: "LRU Cache",
    difficulty: "Medium",
    orderInPattern: 1,
    twinProblemSlug: "lld-lfu-cache",
    statementMd:
      "Design a data structure that follows the **Least Recently Used (LRU)** cache eviction policy.\n\nImplement the `LRUCache` class:\n- `LRUCache(capacity)`: Initialize the cache with a positive integer capacity.\n- `get(key)`: Return the value of `key` if it exists (and mark it as most recently used), otherwise return `-1`.\n- `put(key, value)`: Update the value of `key` if it exists, or insert `(key, value)`. If inserting causes the number of keys to exceed `capacity`, evict the **least recently used** key.\n\nBoth `get` and `put` must run in **O(1)** average time complexity.",
    constraints: [
      "1 <= capacity <= 3000",
      "0 <= key <= 10^4",
      "0 <= value <= 10^5",
      "At most 2 * 10^5 calls will be made to get and put.",
    ],
    examples: [
      {
        input: 'LRUCache(2) → put(1, 1) → put(2, 2) → get(1) → put(3, 3) → get(2)',
        output: "[null, null, null, 1, null, -1]",
        explanation:
          "After get(1), key 1 becomes most recently used. Inserting key 3 evicts key 2 (the LRU key), so get(2) returns -1.",
      },
      {
        input: 'LRUCache(2) → put(1, 10) → put(2, 20) → put(1, 15) → put(3, 30) → get(1) → get(2)',
        output: "[null, null, null, null, null, 15, -1]",
        explanation:
          "Updating existing key 1 refreshes its recency, so key 2 is evicted when key 3 is added.",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Design Nudge",
        content:
          "A hash map gives O(1) lookup, but cannot track recency order on its own. Pair it with a structure that supports O(1) removal and O(1) move-to-front.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content:
          "Keep a doubly-linked list between dummy `head` (most recent) and dummy `tail` (least recent). Map each key directly to its list node.",
      },
      {
        tier: 3,
        title: "Implementation Blueprint",
        content:
          "On `get(key)`, unlink the node and re-insert right after `head`. On `put(key, value)`, update + move to front if present; otherwise insert after `head` and if `map.size() > capacity`, remove `tail.prev` from both list and map.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class LRUCache {
    public LRUCache(int capacity) {
        // Initialize your LRU cache
    }

    public int get(int key) {
        return -1;
    }

    public void put(int key, int value) {
        // Insert or update key
    }
}`,
      typescript: `export class LRUCache {
  constructor(capacity: number) {
    // Initialize your LRU cache
  }

  get(key: number): number {
    return -1;
  }

  put(key: number, value: number): void {
    // Insert or update key
  }
}`,
      python: `class LRUCache:
    def __init__(self, capacity: int):
        # Initialize your LRU cache
        pass

    def get(self, key: int) -> int:
        return -1

    def put(self, key: int, value: int) -> None:
        # Insert or update key
        pass`,
    },
    driverMeta: {
      mode: "class_ops",
      className: "LRUCache",
      functionName: "LRUCache",
      params: [],
      returnType: "int",
      constructorParams: ["int"],
      methods: {
        get: { params: ["int"], returnType: "int" },
        put: { params: ["int", "int"], returnType: "void" },
      },
    },
    testCases: [
      {
        id: "t1",
        label: "Standard eviction",
        operations: ["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get"],
        args: [[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]],
        expected: [null, null, null, 1, null, -1, null, -1, 3, 4],
      },
      {
        id: "t2",
        label: "Update refreshes recency",
        operations: ["LRUCache", "put", "put", "put", "put", "get", "get"],
        args: [[2], [1, 10], [2, 20], [1, 15], [3, 30], [1], [2]],
        expected: [null, null, null, null, null, 15, -1],
      },
      {
        id: "t3",
        label: "Capacity 1",
        operations: ["LRUCache", "put", "get", "put", "get", "get"],
        args: [[1], [5, 50], [5], [6, 60], [5], [6]],
        expected: [null, null, 50, null, -1, 60],
        isHidden: true,
      },
      {
        id: "t4",
        label: "Missing key & repeated gets",
        operations: ["LRUCache", "get", "put", "put", "get", "get", "put", "get", "get"],
        args: [[2], [99], [2, 1], [3, 2], [3], [2], [4, 3], [2], [3]],
        expected: [null, -1, null, null, 2, 1, null, 1, -1],
        isHidden: true,
      },
    ],
    timeComplexity: "O(1) per get/put",
    spaceComplexity: "O(capacity)",
    approachSummary:
      "Combine a hash map (`key -> Node`) with a doubly-linked list ordered from most-recently-used (`head.next`) to least-recently-used (`tail.prev`). Dummy sentinels eliminate null edge cases during unlinking and insertion.",
  },
  {
    slug: "lld-lfu-cache",
    patternSlug: "lld-data-structures",
    subPattern: "Frequency Buckets + DLL",
    leetcodeNumber: 460,
    leetcodeUrl: "https://leetcode.com/problems/lfu-cache/",
    title: "LFU Cache",
    difficulty: "Hard",
    orderInPattern: 2,
    twinProblemSlug: "lld-lru-cache",
    statementMd:
      "Design and implement a **Least Frequently Used (LFU)** cache.\n\nImplement the `LFUCache` class:\n- `LFUCache(capacity)`: Initialize the cache with capacity `capacity`.\n- `get(key)`: Return the value of `key` if present (incrementing its use count by 1), otherwise return `-1`.\n- `put(key, value)`: Update `key` if present (incrementing its use count), or insert it with use count `1`. If at capacity before inserting a new key, evict the **least frequently used** key. When there is a tie in frequency, evict the **least recently used** key among them.\n\nBoth `get` and `put` must run in **O(1)** average time.",
    constraints: [
      "1 <= capacity <= 10^4",
      "0 <= key <= 10^5",
      "0 <= value <= 10^9",
      "At most 2 * 10^5 calls to get and put.",
    ],
    examples: [
      {
        input: "LFUCache(2) → put(1, 1) → put(2, 2) → get(1) → put(3, 3) → get(2) → get(3)",
        output: "[null, null, null, 1, null, -1, 3]",
        explanation:
          "Key 1 has freq 2 while key 2 has freq 1. Inserting key 3 evicts key 2.",
      },
      {
        input: "LFUCache(2) → put(1, 1) → put(2, 2) → put(3, 3) → get(1) → get(2)",
        output: "[null, null, null, null, -1, 2]",
        explanation:
          "Keys 1 and 2 both have freq 1, so the LRU tie-breaker evicts key 1.",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Design Nudge",
        content:
          "Maintain one doubly-linked list per frequency count, plus a `minFreq` integer tracking the smallest non-empty frequency bucket.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content:
          "Every node lives in `freqToList[node.freq]`. When a node's frequency increases from `f` to `f + 1`, if `f == minFreq` and `freqToList[f]` becomes empty, increment `minFreq`.",
      },
      {
        tier: 3,
        title: "Implementation Blueprint",
        content:
          "Keep `keyToNode` and `freqToList` maps. On new insert when full, pop the tail of `freqToList[minFreq]`, remove it from `keyToNode`, then insert the new node into bucket `1` and reset `minFreq = 1`.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class LFUCache {
    public LFUCache(int capacity) {
        // Initialize your LFU cache
    }

    public int get(int key) {
        return -1;
    }

    public void put(int key, int value) {
        // Insert or update key
    }
}`,
      typescript: `export class LFUCache {
  constructor(capacity: number) {
    // Initialize your LFU cache
  }

  get(key: number): number {
    return -1;
  }

  put(key: number, value: number): void {
    // Insert or update key
  }
}`,
      python: `class LFUCache:
    def __init__(self, capacity: int):
        # Initialize your LFU cache
        pass

    def get(self, key: int) -> int:
        return -1

    def put(self, key: int, value: int) -> None:
        # Insert or update key
        pass`,
    },
    driverMeta: {
      mode: "class_ops",
      className: "LFUCache",
      functionName: "LFUCache",
      params: [],
      returnType: "int",
      constructorParams: ["int"],
      methods: {
        get: { params: ["int"], returnType: "int" },
        put: { params: ["int", "int"], returnType: "void" },
      },
    },
    testCases: [
      {
        id: "t1",
        label: "Classic LFU eviction",
        operations: ["LFUCache", "put", "put", "get", "put", "get", "get", "put", "get", "get", "get"],
        args: [[2], [1, 1], [2, 2], [1], [3, 3], [2], [3], [4, 4], [1], [3], [4]],
        expected: [null, null, null, 1, null, -1, 3, null, -1, 3, 4],
      },
      {
        id: "t2",
        label: "LRU tie-break on equal freq",
        operations: ["LFUCache", "put", "put", "put", "get", "get", "get"],
        args: [[2], [1, 10], [2, 20], [3, 30], [1], [2], [3]],
        expected: [null, null, null, null, -1, 20, 30],
      },
      {
        id: "t3",
        label: "Update increments frequency",
        operations: ["LFUCache", "put", "put", "put", "put", "get", "get"],
        args: [[2], [1, 1], [2, 2], [1, 10], [3, 3], [1], [2]],
        expected: [null, null, null, null, null, 10, -1],
        isHidden: true,
      },
      {
        id: "t4",
        label: "Capacity 1",
        operations: ["LFUCache", "put", "get", "put", "get", "get"],
        args: [[1], [2, 1], [2], [3, 2], [2], [3]],
        expected: [null, null, 1, null, -1, 2],
        isHidden: true,
      },
    ],
    timeComplexity: "O(1) per get/put",
    spaceComplexity: "O(capacity)",
    approachSummary:
      "Track `key -> Node(key, val, freq)` and `freq -> DoublyLinkedList` with a `minFreq` pointer. Every access promotes a node from bucket `f` to `f + 1`, and eviction always removes the least recently used node in bucket `minFreq`.",
  },
  {
    slug: "lld-min-stack",
    patternSlug: "lld-data-structures",
    subPattern: "Auxiliary Invariant Stack",
    leetcodeNumber: 155,
    leetcodeUrl: "https://leetcode.com/problems/min-stack/",
    title: "Min Stack",
    difficulty: "Easy",
    orderInPattern: 3,
    twinProblemSlug: "lld-time-based-kv-store",
    statementMd:
      "Design a stack that supports `push`, `pop`, `top`, and retrieving the minimum element in **O(1)** time.\n\nImplement the `MinStack` class:\n- `MinStack()`: Initializes the stack object.\n- `push(val)`: Pushes element `val` onto the stack.\n- `pop()`: Removes the element on the top of the stack.\n- `top()`: Returns the top element of the stack.\n- `getMin()`: Returns the minimum element currently in the stack.",
    constraints: [
      "-2^31 <= val <= 2^31 - 1",
      "`pop`, `top`, and `getMin` are always called on non-empty stacks.",
      "At most 3 * 10^4 calls will be made to all methods combined.",
    ],
    examples: [
      {
        input: "MinStack() → push(-2) → push(0) → push(-3) → getMin() → pop() → top() → getMin()",
        output: "[null, null, null, null, -3, null, 0, -2]",
        explanation:
          "After popping -3, the previous minimum -2 is restored in O(1) time.",
      },
      {
        input: "MinStack() → push(2) → push(2) → pop() → getMin()",
        output: "[null, null, null, null, 2]",
        explanation:
          "Duplicate minimums must remain intact when only one copy is popped.",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Design Nudge",
        content:
          "A single scalar `min` variable fails when the minimum element is popped. How can you remember the minimum at every stack height?",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content:
          "Store `(value, currentMin)` pairs or maintain a parallel `minStack` whose top always equals the minimum of the prefix ending at the current stack height.",
      },
      {
        tier: 3,
        title: "Implementation Blueprint",
        content:
          "On `push(val)`, push `val` to `stack` and push `min(val, minStack.peek())` to `minStack`. On `pop()`, pop both stacks in lockstep.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class MinStack {
    public MinStack() {
        // Initialize your stack
    }

    public void push(int val) {
    }

    public void pop() {
    }

    public int top() {
        return 0;
    }

    public int getMin() {
        return 0;
    }
}`,
      typescript: `export class MinStack {
  constructor() {
    // Initialize your stack
  }

  push(val: number): void {}

  pop(): void {}

  top(): number {
    return 0;
  }

  getMin(): number {
    return 0;
  }
}`,
      python: `class MinStack:
    def __init__(self):
        # Initialize your stack
        pass

    def push(self, val: int) -> None:
        pass

    def pop(self) -> None:
        pass

    def top(self) -> int:
        return 0

    def getMin(self) -> int:
        return 0`,
    },
    driverMeta: {
      mode: "class_ops",
      className: "MinStack",
      functionName: "MinStack",
      params: [],
      returnType: "int",
      constructorParams: [],
      methods: {
        push: { params: ["int"], returnType: "void" },
        pop: { params: [], returnType: "void" },
        top: { params: [], returnType: "int" },
        getMin: { pythonName: "getMin", params: [], returnType: "int" },
      },
    },
    testCases: [
      {
        id: "t1",
        label: "Classic push/pop/min",
        operations: ["MinStack", "push", "push", "push", "getMin", "pop", "top", "getMin"],
        args: [[], [-2], [0], [-3], [], [], [], []],
        expected: [null, null, null, null, -3, null, 0, -2],
      },
      {
        id: "t2",
        label: "Duplicate minimums",
        operations: ["MinStack", "push", "push", "push", "getMin", "pop", "getMin", "pop", "getMin"],
        args: [[], [2], [0], [0], [], [], [], [], []],
        expected: [null, null, null, null, 0, null, 0, null, 2],
      },
      {
        id: "t3",
        label: "Decreasing then increasing",
        operations: ["MinStack", "push", "push", "push", "pop", "push", "getMin", "top"],
        args: [[], [10], [5], [1], [], [7], [], []],
        expected: [null, null, null, null, null, null, 5, 7],
        isHidden: true,
      },
    ],
    timeComplexity: "O(1) per operation",
    spaceComplexity: "O(n)",
    approachSummary:
      "Maintain a parallel stack of prefix minimums (or store `(val, minSoFar)` tuples) so `getMin()` always reads the top in O(1) and `pop()` restores the previous minimum automatically.",
  },
  {
    slug: "lld-time-based-kv-store",
    patternSlug: "lld-data-structures",
    subPattern: "Hash Map + Binary Search Log",
    leetcodeNumber: 981,
    leetcodeUrl: "https://leetcode.com/problems/time-based-key-value-store/",
    title: "Time-Based Key-Value Store",
    difficulty: "Medium",
    orderInPattern: 4,
    twinProblemSlug: "lld-lru-cache",
    statementMd:
      "Design a time-based key-value data structure that can store multiple values for the same key at different timestamps and retrieve the key's value at a specific timestamp.\n\nImplement the `TimeMap` class:\n- `TimeMap()`: Initializes the store.\n- `set(key, value, timestamp)`: Stores `key` with `value` at the given `timestamp`.\n- `get(key, timestamp)`: Returns the value associated with the largest `timestamp_prev <= timestamp` for `key`. If no such value exists, return `\"\"`.",
    constraints: [
      "1 <= key.length, value.length <= 100",
      "1 <= timestamp <= 10^7",
      "All timestamps passed to `set` for a given key are strictly increasing.",
      "At most 2 * 10^5 calls to set and get.",
    ],
    examples: [
      {
        input: 'TimeMap() → set("foo", "bar", 1) → get("foo", 1) → get("foo", 3) → set("foo", "bar2", 4) → get("foo", 4) → get("foo", 5)',
        output: '[null, null, "bar", "bar", null, "bar2", "bar2"]',
        explanation:
          "At timestamp 3, the latest version <= 3 is timestamp 1 (\"bar\").",
      },
      {
        input: 'TimeMap() → set("k", "v2", 10) → get("k", 5) → get("missing", 10)',
        output: '[null, null, "", ""]',
        explanation:
          "No timestamp <= 5 exists for \"k\", and \"missing\" was never set.",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Design Nudge",
        content:
          "Notice the constraint: timestamps for each key arrive in strictly increasing order. What does that guarantee about an append-only list per key?",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content:
          "Map `key -> List<(timestamp, value)>`. Because the list is always sorted by timestamp, `set` is O(1) append and `get` is binary search for the rightmost `t <= timestamp`.",
      },
      {
        tier: 3,
        title: "Implementation Blueprint",
        content:
          "Use binary search with `lo = 0, hi = list.size() - 1`, recording `ans = list.get(mid).value` whenever `list.get(mid).timestamp <= timestamp` and advancing `lo = mid + 1`.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class TimeMap {
    public TimeMap() {
        // Initialize your time-based KV store
    }

    public void set(String key, String value, int timestamp) {
    }

    public String get(String key, int timestamp) {
        return "";
    }
}`,
      typescript: `export class TimeMap {
  constructor() {
    // Initialize your time-based KV store
  }

  set(key: string, value: string, timestamp: number): void {}

  get(key: string, timestamp: number): string {
    return "";
  }
}`,
      python: `class TimeMap:
    def __init__(self):
        # Initialize your time-based KV store
        pass

    def set(self, key: str, value: str, timestamp: int) -> None:
        pass

    def get(self, key: str, timestamp: int) -> str:
        return ""`,
    },
    driverMeta: {
      mode: "class_ops",
      className: "TimeMap",
      functionName: "TimeMap",
      params: [],
      returnType: "string",
      constructorParams: [],
      methods: {
        set: { params: ["string", "string", "int"], returnType: "void" },
        get: { params: ["string", "int"], returnType: "string" },
      },
    },
    testCases: [
      {
        id: "t1",
        label: "Basic version lookup",
        operations: ["TimeMap", "set", "get", "get", "set", "get", "get"],
        args: [[], ["foo", "bar", 1], ["foo", 1], ["foo", 3], ["foo", "bar2", 4], ["foo", 4], ["foo", 5]],
        expected: [null, null, "bar", "bar", null, "bar2", "bar2"],
      },
      {
        id: "t2",
        label: "Before first timestamp & missing key",
        operations: ["TimeMap", "set", "get", "get", "get"],
        args: [[], ["a", "v1", 10], ["a", 5], ["a", 10], ["b", 10]],
        expected: [null, null, "", "v1", ""],
      },
      {
        id: "t3",
        label: "Multiple keys & mid-history lookup",
        operations: ["TimeMap", "set", "set", "set", "set", "get", "get", "get"],
        args: [
          [],
          ["love", "high", 10],
          ["love", "low", 20],
          ["hope", "one", 15],
          ["love", "mid", 30],
          ["love", 15],
          ["love", 25],
          ["hope", 14],
        ],
        expected: [null, null, null, null, null, "high", "low", ""],
        isHidden: true,
      },
    ],
    timeComplexity: "O(1) set · O(log k) get",
    spaceComplexity: "O(n)",
    approachSummary:
      "Store an append-only list of `(timestamp, value)` entries per key. Since timestamps arrive strictly sorted, `get` binary-searches for the rightmost timestamp `<= target` in O(log k).",
  },

  // ==================== B8: MACHINE CODING SYSTEMS (4) ====================
  {
    slug: "lld-parking-lot",
    patternSlug: "lld-machine-coding",
    subPattern: "Resource Allocation & Sizing",
    leetcodeNumber: null,
    leetcodeUrl: null,
    title: "Parking Lot System",
    difficulty: "Easy",
    orderInPattern: 1,
    twinProblemSlug: "lld-vending-machine",
    statementMd:
      "Design an object-oriented **Parking Lot** that manages three spot sizes: `\"compact\"`, `\"regular\"`, and `\"large\"`.\n\nImplement the `ParkingLot` class:\n- `ParkingLot(compactSpots, regularSpots, largeSpots)`: Initializes the lot with the given counts of each spot size.\n- `park(vehicleId, vehicleType)`: Parks a vehicle with unique `vehicleId` and type `\"compact\"`, `\"regular\"`, or `\"large\"`. Fit rules (prefer the smallest fitting spot first):\n  - `\"compact\"` fits in `compact` → `regular` → `large`\n  - `\"regular\"` fits in `regular` → `large`\n  - `\"large\"` fits in `large` only\n  Returns `true` if parked, or `false` if no fitting spot is free OR if `vehicleId` is already parked.\n- `leave(vehicleId)`: Frees the exact spot occupied by `vehicleId` and returns `true`, or `false` if `vehicleId` is not currently parked.\n- `availableSpots(spotType)`: Returns the current count of free spots for `spotType` (`\"compact\"`, `\"regular\"`, or `\"large\"`).",
    constraints: [
      "0 <= compactSpots, regularSpots, largeSpots <= 10^4",
      "`vehicleType` and `spotType` are one of `\"compact\"`, `\"regular\"`, `\"large\"`.",
      "A vehicle that has left may park again later.",
    ],
    examples: [
      {
        input: 'ParkingLot(1, 1, 0) → park("C1", "compact") → park("C2", "compact") → availableSpots("regular") → leave("C2") → availableSpots("regular")',
        output: "[null, true, true, 0, true, 1]",
        explanation:
          "C1 takes the compact spot. C2 overflows into the regular spot. When C2 leaves, the regular spot is freed.",
      },
      {
        input: 'ParkingLot(1, 0, 0) → park("L1", "large") → park("C1", "compact") → park("C1", "compact")',
        output: "[null, false, true, false]",
        explanation:
          "Large vehicles cannot use compact spots, and duplicate active vehicleId C1 is rejected.",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Design Nudge",
        content:
          "Track two things cleanly: available spot counts per spot type, and a map from active `vehicleId` to the exact spot type it was assigned.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content:
          "Always allocate the smallest eligible spot first, and record the *allocated* spot type (not the vehicle's type) so `leave()` restores the right bucket.",
      },
      {
        tier: 3,
        title: "Implementation Blueprint",
        content:
          "Map each `vehicleType` to its ordered candidate list (`compact -> [compact, regular, large]`, `regular -> [regular, large]`, `large -> [large]`). Guard against duplicate active `vehicleId` before decrementing.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class ParkingLot {
    public ParkingLot(int compactSpots, int regularSpots, int largeSpots) {
        // Initialize parking lot capacities
    }

    public boolean park(String vehicleId, String vehicleType) {
        return false;
    }

    public boolean leave(String vehicleId) {
        return false;
    }

    public int availableSpots(String spotType) {
        return 0;
    }
}`,
      typescript: `export class ParkingLot {
  constructor(compactSpots: number, regularSpots: number, largeSpots: number) {
    // Initialize parking lot capacities
  }

  park(vehicleId: string, vehicleType: string): boolean {
    return false;
  }

  leave(vehicleId: string): boolean {
    return false;
  }

  availableSpots(spotType: string): number {
    return 0;
  }
}`,
      python: `class ParkingLot:
    def __init__(self, compact_spots: int, regular_spots: int, large_spots: int):
        # Initialize parking lot capacities
        pass

    def park(self, vehicle_id: str, vehicle_type: str) -> bool:
        return False

    def leave(self, vehicle_id: str) -> bool:
        return False

    def available_spots(self, spot_type: str) -> int:
        return 0`,
    },
    driverMeta: {
      mode: "class_ops",
      className: "ParkingLot",
      functionName: "ParkingLot",
      params: [],
      returnType: "boolean",
      constructorParams: ["int", "int", "int"],
      methods: {
        park: { params: ["string", "string"], returnType: "boolean" },
        leave: { params: ["string"], returnType: "boolean" },
        availableSpots: {
          pythonName: "available_spots",
          params: ["string"],
          returnType: "int",
        },
      },
    },
    testCases: [
      {
        id: "t1",
        label: "Overflow & release",
        operations: ["ParkingLot", "park", "park", "availableSpots", "availableSpots", "leave", "availableSpots"],
        args: [[1, 1, 0], ["C1", "compact"], ["C2", "compact"], ["compact"], ["regular"], ["C2"], ["regular"]],
        expected: [null, true, true, 0, 0, true, 1],
      },
      {
        id: "t2",
        label: "Duplicate & oversize rejection",
        operations: ["ParkingLot", "park", "park", "park", "leave", "leave"],
        args: [[1, 0, 0], ["L1", "large"], ["C1", "compact"], ["C1", "compact"], ["C1"], ["C1"]],
        expected: [null, false, true, false, true, false],
      },
      {
        id: "t3",
        label: "Re-parking after leaving & large spots",
        operations: ["ParkingLot", "park", "park", "park", "leave", "park", "availableSpots"],
        args: [[0, 1, 1], ["R1", "regular"], ["R2", "regular"], ["L1", "large"], ["R2"], ["L1", "large"], ["large"]],
        expected: [null, true, true, false, true, true, 0],
        isHidden: true,
      },
    ],
    timeComplexity: "O(1) per operation",
    spaceComplexity: "O(active vehicles)",
    approachSummary:
      "Maintain free counts per spot size and an `activeVehicles` map (`vehicleId -> assignedSpotType`). On `park`, iterate over the ordered fallback list for `vehicleType`; on `leave`, increment the recorded `assignedSpotType`.",
  },
  {
    slug: "lld-rate-limiter",
    patternSlug: "lld-machine-coding",
    subPattern: "Token Bucket Algorithm",
    leetcodeNumber: null,
    leetcodeUrl: null,
    title: "Token Bucket Rate Limiter",
    difficulty: "Medium",
    orderInPattern: 2,
    twinProblemSlug: "lld-lru-cache",
    statementMd:
      "Design an in-memory **per-user Token Bucket Rate Limiter**.\n\nImplement the `RateLimiter` class:\n- `RateLimiter(capacity, refillRatePerSec)`: Each user starts with a full bucket of `capacity` tokens on their first request, refilling at `refillRatePerSec` tokens per second (capped at `capacity`).\n- `allowRequest(userId, timestampSec)`: Lazy-refills `userId`'s bucket up to `timestampSec`: `tokens = min(capacity, tokens + (timestampSec - lastTimestamp) * refillRatePerSec)`. If `tokens >= 1`, consumes `1` token, updates `lastTimestamp = timestampSec`, and returns `true`. Otherwise updates `lastTimestamp = timestampSec` and returns `false`.\n- `remainingTokens(userId, timestampSec)`: Returns the number of tokens available for `userId` at `timestampSec` without consuming a token (or `capacity` if `userId` has never made a request).",
    constraints: [
      "1 <= capacity <= 10^5",
      "1 <= refillRatePerSec <= 10^4",
      "Timestamps for a given `userId` are non-decreasing integers (`timestampSec >= lastTimestamp`).",
    ],
    examples: [
      {
        input: 'RateLimiter(2, 1) → allowRequest("u1", 0) → allowRequest("u1", 0) → allowRequest("u1", 0) → allowRequest("u1", 1)',
        output: "[null, true, true, false, true]",
        explanation:
          "u1 consumes 2 tokens at t=0, third request at t=0 is denied, then 1 token refills at t=1 so the next request succeeds.",
      },
      {
        input: 'RateLimiter(3, 2) → allowRequest("u1", 0) → remainingTokens("u1", 0) → remainingTokens("u1", 10)',
        output: "[null, true, 2, 3]",
        explanation:
          "Refill is always capped at `capacity` (3).",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Design Nudge",
        content:
          "You do NOT need a background timer thread to refill tokens — compute refills lazily whenever a user makes a request or queries remaining tokens.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content:
          "Store `(tokens, lastTimestamp)` per `userId`. Lazy refill formula: `min(capacity, tokens + (now - lastTimestamp) * refillRatePerSec)`.",
      },
      {
        tier: 3,
        title: "Implementation Blueprint",
        content:
          "Use 64-bit integers (`long` in Java) for `(now - lastTimestamp) * refillRatePerSec` before clamping to `capacity` to avoid overflow on large time jumps.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class RateLimiter {
    public RateLimiter(int capacity, int refillRatePerSec) {
        // Initialize rate limiter configuration
    }

    public boolean allowRequest(String userId, int timestampSec) {
        return false;
    }

    public int remainingTokens(String userId, int timestampSec) {
        return 0;
    }
}`,
      typescript: `export class RateLimiter {
  constructor(capacity: number, refillRatePerSec: number) {
    // Initialize rate limiter configuration
  }

  allowRequest(userId: string, timestampSec: number): boolean {
    return false;
  }

  remainingTokens(userId: string, timestampSec: number): number {
    return 0;
  }
}`,
      python: `class RateLimiter:
    def __init__(self, capacity: int, refill_rate_per_sec: int):
        # Initialize rate limiter configuration
        pass

    def allow_request(self, user_id: str, timestamp_sec: int) -> bool:
        return False

    def remaining_tokens(self, user_id: str, timestamp_sec: int) -> int:
        return 0`,
    },
    driverMeta: {
      mode: "class_ops",
      className: "RateLimiter",
      functionName: "RateLimiter",
      params: [],
      returnType: "boolean",
      constructorParams: ["int", "int"],
      methods: {
        allowRequest: {
          pythonName: "allow_request",
          params: ["string", "int"],
          returnType: "boolean",
        },
        remainingTokens: {
          pythonName: "remaining_tokens",
          params: ["string", "int"],
          returnType: "int",
        },
      },
    },
    testCases: [
      {
        id: "t1",
        label: "Burst and refill",
        operations: ["RateLimiter", "allowRequest", "allowRequest", "allowRequest", "allowRequest", "remainingTokens"],
        args: [[2, 1], ["u1", 0], ["u1", 0], ["u1", 0], ["u1", 1], ["u1", 1]],
        expected: [null, true, true, false, true, 0],
      },
      {
        id: "t2",
        label: "Independent user buckets & cap",
        operations: ["RateLimiter", "allowRequest", "allowRequest", "remainingTokens", "remainingTokens", "remainingTokens"],
        args: [[3, 2], ["u1", 5], ["u1", 5], ["u1", 5], ["u1", 20], ["u2", 5]],
        expected: [null, true, true, 1, 3, 3],
      },
      {
        id: "t3",
        label: "Multi-second partial refill",
        operations: ["RateLimiter", "allowRequest", "allowRequest", "allowRequest", "allowRequest", "remainingTokens", "allowRequest"],
        args: [[3, 1], ["a", 10], ["a", 10], ["a", 10], ["a", 10], ["a", 12], ["a", 12]],
        expected: [null, true, true, true, false, 2, true],
        isHidden: true,
      },
    ],
    timeComplexity: "O(1) per request",
    spaceComplexity: "O(active users)",
    approachSummary:
      "Lazy token bucket per user: store `(tokens, lastTimestamp)` in a hash map and recompute `min(capacity, tokens + elapsed * refillRatePerSec)` on demand without any background threads.",
  },
  {
    slug: "lld-vending-machine",
    patternSlug: "lld-machine-coding",
    subPattern: "State & Inventory Machine",
    leetcodeNumber: null,
    leetcodeUrl: null,
    title: "Vending Machine",
    difficulty: "Easy",
    orderInPattern: 3,
    twinProblemSlug: "lld-parking-lot",
    statementMd:
      "Design a stateful **Vending Machine** controller managing inventory, inserted balance, dispensing, and refunds.\n\nImplement the `VendingMachine` class:\n- `VendingMachine()`: Initializes an empty machine with balance `0`.\n- `addItem(code, price, quantity)`: Adds or restocks item `code` with unit `price` and adds `quantity` to its stock.\n- `insertCoin(amount)`: Adds positive `amount` to the current user balance and returns the updated balance.\n- `selectItem(code)`: Attempts to purchase 1 unit of `code`:\n  - If `code` does not exist or its quantity is `0`, return `\"OUT_OF_STOCK\"` (balance unchanged).\n  - Else if `balance < price`, return `\"INSUFFICIENT_FUNDS\"` (balance & stock unchanged).\n  - Else decrement stock by `1`, subtract `price` from `balance`, and return `\"DISPENSED\"`.\n- `refund()`: Resets the current balance to `0` and returns the refunded amount.",
    constraints: [
      "1 <= price, amount <= 10^4",
      "1 <= quantity <= 10^4",
      "`code` is a non-empty alphanumeric string.",
    ],
    examples: [
      {
        input: 'VendingMachine() → addItem("A1", 25, 1) → insertCoin(10) → selectItem("A1") → insertCoin(20) → selectItem("A1") → refund()',
        output: '[null, null, 10, "INSUFFICIENT_FUNDS", 30, "DISPENSED", 5]',
        explanation:
          "First attempt lacks funds (10 < 25). After inserting 20 more (balance 30), A1 dispenses and refund returns the remaining 5.",
      },
      {
        input: 'VendingMachine() → addItem("B1", 10, 1) → insertCoin(25) → selectItem("B1") → selectItem("B1")',
        output: '[null, null, 25, "DISPENSED", "OUT_OF_STOCK"]',
        explanation:
          "Stock check happens before balance deduction; once stock hits 0, the next select returns OUT_OF_STOCK.",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Design Nudge",
        content:
          "Separate item inventory (`code -> Item(price, quantity)`) from the active session `balance`.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content:
          "Check `OUT_OF_STOCK` before `INSUFFICIENT_FUNDS`, and only mutate `balance` and `quantity` when both checks pass.",
      },
      {
        tier: 3,
        title: "Implementation Blueprint",
        content:
          "On `addItem`, if `code` already exists, update its price and increment its quantity. On `refund`, capture `int r = balance; balance = 0; return r;`.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class VendingMachine {
    public VendingMachine() {
        // Initialize vending machine
    }

    public void addItem(String code, int price, int quantity) {
    }

    public int insertCoin(int amount) {
        return 0;
    }

    public String selectItem(String code) {
        return "";
    }

    public int refund() {
        return 0;
    }
}`,
      typescript: `export class VendingMachine {
  constructor() {
    // Initialize vending machine
  }

  addItem(code: string, price: number, quantity: number): void {}

  insertCoin(amount: number): number {
    return 0;
  }

  selectItem(code: string): string {
    return "";
  }

  refund(): number {
    return 0;
  }
}`,
      python: `class VendingMachine:
    def __init__(self):
        # Initialize vending machine
        pass

    def add_item(self, code: str, price: int, quantity: int) -> None:
        pass

    def insert_coin(self, amount: int) -> int:
        return 0

    def select_item(self, code: str) -> str:
        return ""

    def refund(self) -> int:
        return 0`,
    },
    driverMeta: {
      mode: "class_ops",
      className: "VendingMachine",
      functionName: "VendingMachine",
      params: [],
      returnType: "string",
      constructorParams: [],
      methods: {
        addItem: {
          pythonName: "add_item",
          params: ["string", "int", "int"],
          returnType: "void",
        },
        insertCoin: {
          pythonName: "insert_coin",
          params: ["int"],
          returnType: "int",
        },
        selectItem: {
          pythonName: "select_item",
          params: ["string"],
          returnType: "string",
        },
        refund: { params: [], returnType: "int" },
      },
    },
    testCases: [
      {
        id: "t1",
        label: "Insufficient funds then dispense & change",
        operations: ["VendingMachine", "addItem", "insertCoin", "selectItem", "insertCoin", "selectItem", "refund"],
        args: [[], ["A1", 25, 1], [10], ["A1"], [20], ["A1"], []],
        expected: [null, null, 10, "INSUFFICIENT_FUNDS", 30, "DISPENSED", 5],
      },
      {
        id: "t2",
        label: "Out of stock & unknown code",
        operations: ["VendingMachine", "selectItem", "addItem", "insertCoin", "selectItem", "selectItem", "refund"],
        args: [[], ["Z9"], ["B1", 10, 1], [25], ["B1"], ["B1"], []],
        expected: [null, "OUT_OF_STOCK", null, 25, "DISPENSED", "OUT_OF_STOCK", 15],
      },
      {
        id: "t3",
        label: "Restock & double refund",
        operations: ["VendingMachine", "addItem", "insertCoin", "selectItem", "addItem", "selectItem", "refund", "refund"],
        args: [[], ["C1", 15, 1], [30], ["C1"], ["C1", 15, 1], ["C1"], [], []],
        expected: [null, null, 30, "DISPENSED", null, "DISPENSED", 0, 0],
        isHidden: true,
      },
    ],
    timeComplexity: "O(1) per operation",
    spaceComplexity: "O(items)",
    approachSummary:
      "Model inventory as `code -> (price, quantity)` and guard every state transition (`OUT_OF_STOCK` → `INSUFFICIENT_FUNDS` → `DISPENSED`) so failed purchases never mutate stock or balance.",
  },
  {
    slug: "lld-splitwise",
    patternSlug: "lld-machine-coding",
    subPattern: "Pairwise Balance Ledger",
    leetcodeNumber: null,
    leetcodeUrl: null,
    title: "Splitwise Expense Manager",
    difficulty: "Medium",
    orderInPattern: 4,
    twinProblemSlug: "lld-parking-lot",
    statementMd:
      "Design a simplified **Splitwise** expense-sharing ledger that tracks net pairwise balances between users.\n\nImplement the `Splitwise` class:\n- `Splitwise()`: Initializes an empty ledger.\n- `addEqualExpense(payer, amount, participants)`: Splits `amount` equally across `participants` using integer division (`share = amount / participants.length`). Every participant other than `payer` now owes `payer` an additional `share`.\n- `getBalance(userA, userB)`: Returns the net amount `userB` owes `userA` (positive if `userB` owes `userA`, negative if `userA` owes `userB`, `0` if settled or same user).\n- `settle(fromUser, toUser, amount)`: Records that `fromUser` paid `toUser` `amount`, reducing what `fromUser` owes `toUser` (or increasing what `toUser` owes `fromUser` if overpaid).\n- `getTotalOwedTo(user)`: Returns the sum of all positive net balances owed **to** `user` across all other users.",
    constraints: [
      "1 <= amount <= 10^6",
      "1 <= participants.length <= 50; participants are distinct non-empty usernames.",
      "`amount` is divisible by `participants.length` in all test cases.",
    ],
    examples: [
      {
        input: 'Splitwise() → addEqualExpense("alice", 300, ["alice", "bob", "carol"]) → getBalance("alice", "bob") → getBalance("bob", "alice") → getTotalOwedTo("alice")',
        output: "[null, null, 100, -100, 200]",
        explanation:
          "Each participant's share is 100. Bob and Carol each owe Alice 100, so Alice is owed 200 total.",
      },
      {
        input: 'Splitwise() → addEqualExpense("alice", 200, ["alice", "bob"]) → settle("bob", "alice", 60) → getBalance("alice", "bob")',
        output: "[null, null, null, 40]",
        explanation:
          "Bob owed Alice 100 and paid 60, leaving a net balance of 40.",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Design Nudge",
        content:
          "Maintain an antisymmetric ledger invariant: `balance[A][B] == -balance[B][A]` at all times.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content:
          "Whenever `debtor` owes `creditor` `delta`, do `ledger[creditor][debtor] += delta` AND `ledger[debtor][creditor] -= delta`. Notice `settle(fromUser, toUser, amount)` is just the opposite direction: `fromUser` becomes the creditor of `amount`!",
      },
      {
        tier: 3,
        title: "Implementation Blueprint",
        content:
          "Store `Map<String, Map<String, Integer>> ledger`. For `getTotalOwedTo(user)`, sum all `v > 0` in `ledger.get(user).values()`.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class Splitwise {
    public Splitwise() {
        // Initialize ledger
    }

    public void addEqualExpense(String payer, int amount, String[] participants) {
    }

    public int getBalance(String userA, String userB) {
        return 0;
    }

    public void settle(String fromUser, String toUser, int amount) {
    }

    public int getTotalOwedTo(String user) {
        return 0;
    }
}`,
      typescript: `export class Splitwise {
  constructor() {
    // Initialize ledger
  }

  addEqualExpense(payer: string, amount: number, participants: string[]): void {}

  getBalance(userA: string, userB: string): number {
    return 0;
  }

  settle(fromUser: string, toUser: string, amount: number): void {}

  getTotalOwedTo(user: string): number {
    return 0;
  }
}`,
      python: `class Splitwise:
    def __init__(self):
        # Initialize ledger
        pass

    def add_equal_expense(self, payer: str, amount: int, participants: list[str]) -> None:
        pass

    def get_balance(self, user_a: str, user_b: str) -> int:
        return 0

    def settle(self, from_user: str, to_user: str, amount: int) -> None:
        pass

    def get_total_owed_to(self, user: str) -> int:
        return 0`,
    },
    driverMeta: {
      mode: "class_ops",
      className: "Splitwise",
      functionName: "Splitwise",
      params: [],
      returnType: "int",
      constructorParams: [],
      methods: {
        addEqualExpense: {
          pythonName: "add_equal_expense",
          params: ["string", "int", "string[]"],
          returnType: "void",
        },
        getBalance: {
          pythonName: "get_balance",
          params: ["string", "string"],
          returnType: "int",
        },
        settle: {
          params: ["string", "string", "int"],
          returnType: "void",
        },
        getTotalOwedTo: {
          pythonName: "get_total_owed_to",
          params: ["string"],
          returnType: "int",
        },
      },
    },
    testCases: [
      {
        id: "t1",
        label: "Equal 3-way split & sign symmetry",
        operations: ["Splitwise", "addEqualExpense", "getBalance", "getBalance", "getTotalOwedTo", "getTotalOwedTo"],
        args: [[], ["alice", 300, ["alice", "bob", "carol"]], ["alice", "bob"], ["bob", "alice"], ["alice"], ["bob"]],
        expected: [null, null, 100, -100, 200, 0],
      },
      {
        id: "t2",
        label: "Mutual expenses & settlement",
        operations: ["Splitwise", "addEqualExpense", "addEqualExpense", "getBalance", "settle", "getBalance", "getTotalOwedTo"],
        args: [
          [],
          ["alice", 200, ["alice", "bob"]],
          ["bob", 80, ["alice", "bob"]],
          ["alice", "bob"],
          ["bob", "alice", 60],
          ["alice", "bob"],
          ["alice"],
        ],
        expected: [null, null, null, 60, null, 0, 0],
      },
      {
        id: "t3",
        label: "Payer not in participants & overpayment",
        operations: ["Splitwise", "addEqualExpense", "getBalance", "settle", "getBalance", "getTotalOwedTo"],
        args: [
          [],
          ["alice", 100, ["bob", "carol"]],
          ["alice", "bob"],
          ["bob", "alice", 80],
          ["alice", "bob"],
          ["bob"],
        ],
        expected: [null, null, 50, null, -30, 30],
        isHidden: true,
      },
    ],
    timeComplexity: "O(p) addEqualExpense · O(1) getBalance/settle · O(u) getTotalOwedTo",
    spaceComplexity: "O(u^2) pairwise balances",
    approachSummary:
      "Maintain an antisymmetric pairwise ledger (`ledger[A][B] = -ledger[B][A]`). Both expenses and settlements reduce to updating the same two opposite entries, keeping net balances exact.",
  },
];
