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
];
