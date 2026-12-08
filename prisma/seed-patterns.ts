export interface PatternSeed {
  slug: string;
  name: string;
  category: string;
  description: string;
  mentalModel: string;
  whenToUse: string;
  templateJava: string;
  templateTs: string;
  templatePython: string;
  orderIndex: number;
}

export const PATTERNS: PatternSeed[] = [
  {
    slug: "two-pointers",
    name: "Two Pointers",
    category: "Arrays & Strings",
    description:
      "Use two indices moving toward each other or in the same direction to eliminate nested loops and achieve O(n) scans.",
    mentalModel:
      "Maintain an invariant over the range [left, right]. At every step, prove which pointer can safely move without skipping the optimal answer.",
    whenToUse:
      "Sorted arrays, palindrome checks, pair/triplet sum searches, partitioning, or maximizing area between two boundaries.",
    templateJava: `int left = 0, right = arr.length - 1;
while (left < right) {
    int sum = arr[left] + arr[right];
    if (sum == target) {
        return new int[]{left, right};
    } else if (sum < target) {
        left++;
    } else {
        right--;
    }
}`,
    templateTs: `let left = 0;
let right = arr.length - 1;
while (left < right) {
  const sum = arr[left] + arr[right];
  if (sum === target) return [left, right];
  if (sum < target) left++;
  else right--;
}`,
    templatePython: `left, right = 0, len(arr) - 1
while left < right:
    curr = arr[left] + arr[right]
    if curr == target:
        return [left, right]
    elif curr < target:
        left += 1
    else:
        right -= 1`,
    orderIndex: 1,
  },
  {
    slug: "sliding-window",
    name: "Sliding Window",
    category: "Arrays & Strings",
    description:
      "Expand a contiguous subarray/substring window on the right and shrink from the left whenever a validity constraint breaks.",
    mentalModel:
      "Every element enters the window once (right++) and leaves at most once (left++). Maintain incremental window state in O(1) per move.",
    whenToUse:
      "Longest/shortest contiguous subarray or substring satisfying a frequency, uniqueness, sum, or budget constraint.",
    templateJava: `int left = 0, best = 0;
Map<Character, Integer> freq = new HashMap<>();
for (int right = 0; right < s.length(); right++) {
    char c = s.charAt(right);
    freq.put(c, freq.getOrDefault(c, 0) + 1);
    while (/* window invalid */) {
        char out = s.charAt(left++);
        freq.put(out, freq.get(out) - 1);
    }
    best = Math.max(best, right - left + 1);
}`,
    templateTs: `let left = 0;
let best = 0;
const freq = new Map<string, number>();
for (let right = 0; right < s.length; right++) {
  const c = s[right];
  freq.set(c, (freq.get(c) ?? 0) + 1);
  while (/* window invalid */) {
    const out = s[left++];
    freq.set(out, (freq.get(out) ?? 0) - 1);
  }
  best = Math.max(best, right - left + 1);
}`,
    templatePython: `left = 0
best = 0
freq = {}
for right, ch in enumerate(s):
    freq[ch] = freq.get(ch, 0) + 1
    while False:  # window invalid
        out = s[left]
        freq[out] -= 1
        left += 1
    best = max(best, right - left + 1)`,
    orderIndex: 2,
  },
  {
    slug: "hashmap-frequency",
    name: "Hash Map & Frequency",
    category: "Hashing",
    description:
      "Trade O(n) extra space to turn O(n) lookups, complement checks, and grouping into O(1) average-time operations.",
    mentalModel:
      "Ask: 'What information about previously seen elements would let me answer the current element in O(1)?' Store that exact key-value mapping.",
    whenToUse:
      "Complement lookups (Two Sum), frequency counting, anagram signatures, prefix-sum counts, and Top-K bucket sorting.",
    templateJava: `Map<Integer, Integer> seen = new HashMap<>();
for (int i = 0; i < nums.length; i++) {
    int need = target - nums[i];
    if (seen.containsKey(need)) {
        return new int[]{seen.get(need), i};
    }
    seen.put(nums[i], i);
}`,
    templateTs: `const seen = new Map<number, number>();
for (let i = 0; i < nums.length; i++) {
  const need = target - nums[i];
  if (seen.has(need)) return [seen.get(need)!, i];
  seen.set(nums[i], i);
}`,
    templatePython: `seen = {}
for i, num in enumerate(nums):
    need = target - num
    if need in seen:
        return [seen[need], i]
    seen[num] = i`,
    orderIndex: 3,
  },
  {
    slug: "monotonic-stack",
    name: "Stack & Monotonic Stack",
    category: "Stacks & Queues",
    description:
      "Maintain a stack whose elements stay strictly increasing or decreasing to resolve 'next greater/smaller element' queries in linear time.",
    mentalModel:
      "Keep unresolved indices waiting on the stack. The moment a new element resolves them, pop and compute their answer immediately.",
    whenToUse:
      "Matching nested structures (brackets), next warmer day / next greater element, stock span, or largest histogram rectangle.",
    templateJava: `Deque<Integer> stack = new ArrayDeque<>();
int[] ans = new int[n];
for (int i = 0; i < n; i++) {
    while (!stack.isEmpty() && nums[i] > nums[stack.peek()]) {
        int prev = stack.pop();
        ans[prev] = i - prev;
    }
    stack.push(i);
}`,
    templateTs: `const stack: number[] = [];
const ans = new Array<number>(n).fill(0);
for (let i = 0; i < n; i++) {
  while (stack.length > 0 && nums[i] > nums[stack[stack.length - 1]]) {
    const prev = stack.pop()!;
    ans[prev] = i - prev;
  }
  stack.push(i);
}`,
    templatePython: `stack = []
ans = [0] * n
for i, val in enumerate(nums):
    while stack and val > nums[stack[-1]]:
        prev = stack.pop()
        ans[prev] = i - prev
    stack.append(i)`,
    orderIndex: 4,
  },
  {
    slug: "binary-search",
    name: "Binary Search & Search on Answer",
    category: "Searching",
    description:
      "Exploit monotonicity—either in a sorted array or in a boolean feasibility predicate—to halve the search space every iteration.",
    mentalModel:
      "Define a monotonic predicate feasible(mid) that flips from false to true once. Keep invariant: answer always lies in [lo, hi].",
    whenToUse:
      "Sorted or rotated sorted arrays, finding first/last boundary, or 'minimize the maximum / maximize the minimum' capacity problems.",
    templateJava: `int lo = minPossible, hi = maxPossible;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (feasible(mid)) {
        hi = mid;
    } else {
        lo = mid + 1;
    }
}
return lo;`,
    templateTs: `let lo = minPossible;
let hi = maxPossible;
while (lo < hi) {
  const mid = lo + Math.floor((hi - lo) / 2);
  if (feasible(mid)) hi = mid;
  else lo = mid + 1;
}
return lo;`,
    templatePython: `lo, hi = min_possible, max_possible
while lo < hi:
    mid = lo + (hi - lo) // 2
    if feasible(mid):
        hi = mid
    else:
        lo = mid + 1
return lo`,
    orderIndex: 5,
  },
  {
    slug: "linked-list",
    name: "Linked List & Fast/Slow Pointers",
    category: "Linked Lists",
    description:
      "Manipulate node references in-place using dummy heads, prev/curr/next triplets, and slow/fast pointer speed differentials.",
    mentalModel:
      "Draw the arrows before writing code. Save `next` before rewiring `curr.next`, and use a dummy node to eliminate head edge cases.",
    whenToUse:
      "In-place list reversal, cycle detection, finding middle node, merging sorted lists, or removing the Nth node from the end.",
    templateJava: `ListNode prev = null, curr = head;
while (curr != null) {
    ListNode next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
}
return prev;`,
    templateTs: `let prev: ListNode | null = null;
let curr = head;
while (curr !== null) {
  const next = curr.next;
  curr.next = prev;
  prev = curr;
  curr = next;
}
return prev;`,
    templatePython: `prev, curr = None, head
while curr:
    nxt = curr.next
    curr.next = prev
    prev = curr
    curr = nxt
return prev`,
    orderIndex: 6,
  },
  {
    slug: "trees-dfs-bfs",
    name: "Trees (DFS & BFS)",
    category: "Trees",
    description:
      "Solve hierarchical problems by trusting recursion on subtrees (DFS) or processing level-by-level with a queue (BFS).",
    mentalModel:
      "For DFS: define what a call returns for a subtree, handle the null base case, and combine left & right answers. For BFS: snapshot queue size per level.",
    whenToUse:
      "Tree depth, mirroring, path sums, LCA, diameter, level-order traversal, and right-side view.",
    templateJava: `int dfs(TreeNode node) {
    if (node == null) return 0;
    int left = dfs(node.left);
    int right = dfs(node.right);
    return 1 + Math.max(left, right);
}`,
    templateTs: `function dfs(node: TreeNode | null): number {
  if (!node) return 0;
  return 1 + Math.max(dfs(node.left), dfs(node.right));
}`,
    templatePython: `def dfs(node):
    if not node:
        return 0
    return 1 + max(dfs(node.left), dfs(node.right))`,
    orderIndex: 7,
  },
  {
    slug: "graphs-traversal",
    name: "Graphs (DFS, BFS & Topological Sort)",
    category: "Graphs",
    description:
      "Model grids, dependencies, and networks as vertices and edges; track visited states to avoid cycles and redundant work.",
    mentalModel:
      "Identify what a node is, what its neighbors are, and how you mark visited states (in-place, visited set, or in-degree array for Kahn's BFS).",
    whenToUse:
      "Grid connected components, shortest path in unweighted graphs, cycle detection, and prerequisite ordering.",
    templateJava: `// Kahn's Topological Sort
Queue<Integer> q = new ArrayDeque<>();
for (int i = 0; i < n; i++) if (indegree[i] == 0) q.offer(i);
int visited = 0;
while (!q.isEmpty()) {
    int u = q.poll();
    visited++;
    for (int v : adj.get(u)) {
        if (--indegree[v] == 0) q.offer(v);
    }
}`,
    templateTs: `const q: number[] = [];
for (let i = 0; i < n; i++) if (indegree[i] === 0) q.push(i);
let visited = 0;
while (q.length > 0) {
  const u = q.shift()!;
  visited++;
  for (const v of adj[u]) {
    if (--indegree[v] === 0) q.push(v);
  }
}`,
    templatePython: `from collections import deque
q = deque(i for i in range(n) if indegree[i] == 0)
visited = 0
while q:
    u = q.popleft()
    visited += 1
    for v in adj[u]:
        indegree[v] -= 1
        if indegree[v] == 0:
            q.append(v)`,
    orderIndex: 8,
  },
  {
    slug: "dynamic-programming",
    name: "Dynamic Programming (1D & Unbounded)",
    category: "Dynamic Programming",
    description:
      "Break optimization and counting problems into overlapping subproblems with a crisp state definition and recurrence transition.",
    mentalModel:
      "Step 1: Define dp[i] in plain English. Step 2: Write the recurrence from smaller states. Step 3: Set base cases and iteration order.",
    whenToUse:
      "Count ways, min/max cost, house robber / pick-or-skip decisions, coin change, and sequence optimization.",
    templateJava: `int[] dp = new int[n + 1];
Arrays.fill(dp, INF);
dp[0] = 0;
for (int x = 1; x <= n; x++) {
    for (int choice : choices) {
        if (x >= choice) {
            dp[x] = Math.min(dp[x], dp[x - choice] + 1);
        }
    }
}`,
    templateTs: `const dp = new Array<number>(n + 1).fill(Infinity);
dp[0] = 0;
for (let x = 1; x <= n; x++) {
  for (const choice of choices) {
    if (x >= choice) dp[x] = Math.min(dp[x], dp[x - choice] + 1);
  }
}`,
    templatePython: `dp = [float("inf")] * (n + 1)
dp[0] = 0
for x in range(1, n + 1):
    for choice in choices:
        if x >= choice:
            dp[x] = min(dp[x], dp[x - choice] + 1)`,
    orderIndex: 9,
  },
  {
    slug: "intervals-greedy",
    name: "Intervals & Greedy",
    category: "Greedy & Sorting",
    description:
      "Sort by start or end boundary, then make locally optimal irreversible choices backed by an exchange-argument invariant.",
    mentalModel:
      "Sorting creates order so you only ever compare the current item with the last merged interval or running optimum.",
    whenToUse:
      "Merging overlapping intervals, meeting rooms, non-overlapping interval removal, and Kadane's maximum subarray.",
    templateJava: `Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
List<int[]> merged = new ArrayList<>();
for (int[] iv : intervals) {
    if (merged.isEmpty() || merged.get(merged.size() - 1)[1] < iv[0]) {
        merged.add(iv);
    } else {
        merged.get(merged.size() - 1)[1] = Math.max(merged.get(merged.size() - 1)[1], iv[1]);
    }
}`,
    templateTs: `intervals.sort((a, b) => a[0] - b[0]);
const merged: number[][] = [];
for (const iv of intervals) {
  if (merged.length === 0 || merged[merged.length - 1][1] < iv[0]) {
    merged.push([...iv]);
  } else {
    merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], iv[1]);
  }
}`,
    templatePython: `intervals.sort(key=lambda x: x[0])
merged = []
for start, end in intervals:
    if not merged or merged[-1][1] < start:
        merged.append([start, end])
    else:
        merged[-1][1] = max(merged[-1][1], end)`,
    orderIndex: 10,
  },
  {
    slug: "heaps-priority-queue",
    name: "Heaps & Priority Queue",
    category: "Heaps & Queues",
    description:
      "Maintain dynamic top-K elements, merge K sorted streams, or greedily schedule tasks by always popping the current extremum in O(log n).",
    mentalModel:
      "Use a min-heap of size K to keep the K largest elements (the root is your eviction threshold), or a max-heap to always greedily pick the highest-priority item.",
    whenToUse:
      "Kth largest/smallest element, K closest points, task scheduling with cooldowns, reorganizing strings, or multi-way merging.",
    templateJava: `PriorityQueue<Integer> minHeap = new PriorityQueue<>();
for (int num : nums) {
    minHeap.offer(num);
    if (minHeap.size() > k) {
        minHeap.poll();
    }
}
return minHeap.peek();`,
    templateTs: `// Keep a bounded top-K structure or binary heap
nums.sort((a, b) => b - a);
return nums[k - 1];`,
    templatePython: `import heapq
min_heap = []
for num in nums:
    heapq.heappush(min_heap, num)
    if len(min_heap) > k:
        heapq.heappop(min_heap)
return min_heap[0]`,
    orderIndex: 11,
  },
  {
    slug: "backtracking-recursion",
    name: "Backtracking & Decision Trees",
    category: "Recursion & Search",
    description:
      "Systematically explore combinatorial decision trees by choosing a branch, recursing deeper, and undoing the choice cleanly upon return.",
    mentalModel:
      "Draw the decision tree first. Every node is a partial state: (1) check base/goal case, (2) iterate valid choices with pruning, (3) choose -> recurse -> unchoose.",
    whenToUse:
      "Subsets, permutations, combination sums, generating valid parentheses, grid word search, palindrome partitioning, and N-Queens.",
    templateJava: `void backtrack(int start, List<Integer> path, List<List<Integer>> res, int[] nums) {
    res.add(new ArrayList<>(path));
    for (int i = start; i < nums.length; i++) {
        path.add(nums[i]);
        backtrack(i + 1, path, res, nums);
        path.remove(path.size() - 1);
    }
}`,
    templateTs: `function backtrack(start: number, path: number[], res: number[][], nums: number[]) {
  res.push([...path]);
  for (let i = start; i < nums.length; i++) {
    path.push(nums[i]);
    backtrack(i + 1, path, res, nums);
    path.pop();
  }
}`,
    templatePython: `def backtrack(start, path, res, nums):
    res.append(path[:])
    for i in range(start, len(nums)):
        path.append(nums[i])
        backtrack(i + 1, path, res, nums)
        path.pop()`,
    orderIndex: 12,
  },
  {
    slug: "dp-2d-advanced",
    name: "2D, String & State-Machine DP",
    category: "Dynamic Programming",
    description:
      "Master multi-dimensional DP tables: two-string alignment, grid paths with obstacles, state-machine stock trading, and interval DP.",
    mentalModel:
      "Define dp[i][j] precisely in English (e.g. 'best answer for prefix s1[0..i) and s2[0..j)'). Transition from already-computed neighbors and handle row 0 / col 0 base cases.",
    whenToUse:
      "Edit distance, LCS, palindromic substrings/subsequences, grid min-cost paths, stock trading with cooldown/fees, and interval partitioning.",
    templateJava: `int[][] dp = new int[m + 1][n + 1];
for (int i = 1; i <= m; i++) {
    for (int j = 1; j <= n; j++) {
        if (s1.charAt(i - 1) == s2.charAt(j - 1)) {
            dp[i][j] = dp[i - 1][j - 1] + 1;
        } else {
            dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
    }
}`,
    templateTs: `const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
for (let i = 1; i <= m; i++) {
  for (let j = 1; j <= n; j++) {
    dp[i][j] = s1[i - 1] === s2[j - 1]
      ? dp[i - 1][j - 1] + 1
      : Math.max(dp[i - 1][j], dp[i][j - 1]);
  }
}`,
    templatePython: `dp = [[0] * (n + 1) for _ in range(m + 1)]
for i in range(1, m + 1):
    for j in range(1, n + 1):
        if s1[i - 1] == s2[j - 1]:
            dp[i][j] = dp[i - 1][j - 1] + 1
        else:
            dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])`,
    orderIndex: 13,
  },
  {
    slug: "graphs-advanced",
    name: "Advanced Graphs (DSU, Shortest Path & MST)",
    category: "Graphs",
    description:
      "Tackle weighted shortest paths (Dijkstra, Bellman-Ford), dynamic connectivity (Union-Find / DSU), Minimum Spanning Trees, and state-space BFS.",
    mentalModel:
      "Unweighted shortest path -> BFS. Non-negative weighted shortest path -> Dijkstra (min-heap). Dynamic connectivity / cycle merging -> Union-Find with path compression.",
    whenToUse:
      "Network delay time, cheapest flights with K stops, redundant connections, word ladder, 01-matrix, and minimum cost to connect all points.",
    templateJava: `// Union-Find (DSU) with Path Compression
int find(int[] parent, int x) {
    if (parent[x] != x) parent[x] = find(parent, parent[x]);
    return parent[x];
}
boolean union(int[] parent, int a, int b) {
    int ra = find(parent, a), rb = find(parent, b);
    if (ra == rb) return false;
    parent[ra] = rb;
    return true;
}`,
    templateTs: `function find(parent: number[], x: number): number {
  if (parent[x] !== x) parent[x] = find(parent, parent[x]);
  return parent[x];
}
function union(parent: number[], a: number, b: number): boolean {
  const ra = find(parent, a), rb = find(parent, b);
  if (ra === rb) return false;
  parent[ra] = rb;
  return true;
}`,
    templatePython: `def find(parent, x):
    if parent[x] != x:
        parent[x] = find(parent, parent[x])
    return parent[x]

def union(parent, a, b):
    ra, rb = find(parent, a), find(parent, b)
    if ra == rb:
        return False
    parent[ra] = rb
    return True`,
    orderIndex: 14,
  },
  {
    slug: "tries-prefix",
    name: "Tries & Prefix Trees",
    category: "Trees & Strings",
    description:
      "Index dictionaries character-by-character in a prefix tree to achieve O(L) prefix lookups, autocomplete, and word-boundary DP.",
    mentalModel:
      "Each edge represents one character and each node marks `isWord`. Shared prefixes collapse into a single path from the root.",
    whenToUse:
      "Longest common prefix, dictionary root replacement, search autocomplete suggestions, longest buildable word, and prefix-indexed DP.",
    templateJava: `class TrieNode {
    TrieNode[] children = new TrieNode[26];
    boolean isWord = false;
}
void insert(TrieNode root, String word) {
    TrieNode curr = root;
    for (char c : word.toCharArray()) {
        int idx = c - 'a';
        if (curr.children[idx] == null) curr.children[idx] = new TrieNode();
        curr = curr.children[idx];
    }
    curr.isWord = true;
}`,
    templateTs: `class TrieNode {
  children = new Map<string, TrieNode>();
  isWord = false;
}
function insert(root: TrieNode, word: string) {
  let curr = root;
  for (const c of word) {
    if (!curr.children.has(c)) curr.children.set(c, new TrieNode());
    curr = curr.children.get(c)!;
  }
  curr.isWord = true;
}`,
    templatePython: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_word = False

def insert(root, word):
    curr = root
    for ch in word:
        if ch not in curr.children:
            curr.children[ch] = TrieNode()
        curr = curr.children[ch]
    curr.is_word = True`,
    orderIndex: 15,
  },
  {
    slug: "bit-manipulation",
    name: "Bit Manipulation & Binary Math",
    category: "Bitwise & Math",
    description:
      "Exploit binary representations—XOR cancellation, bitmasks, Brian Kernighan's `n & (n - 1)` trick, and bit-level arithmetic—for O(1) space solutions.",
    mentalModel:
      "Key identities: `x ^ x = 0`, `x ^ 0 = x`, `n & (n - 1)` clears the lowest set bit, and `n & -n` isolates the lowest set bit.",
    whenToUse:
      "Finding unique/missing numbers in O(1) space, counting set bits, powers of two, bitmask state compression, and bitwise range queries.",
    templateJava: `int single = 0;
for (int num : nums) {
    single ^= num; // duplicates cancel out via x ^ x == 0
}
return single;`,
    templateTs: `let single = 0;
for (const num of nums) {
  single ^= num;
}
return single;`,
    templatePython: `single = 0
for num in nums:
    single ^= num
return single`,
    orderIndex: 16,
  },
];
