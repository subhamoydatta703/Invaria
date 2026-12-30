export interface FoundationModule {
  id: string;
  code: string;
  title: string;
  readTime: string;
  tagline: string;
  summary: string;
  diagramTitle: string;
  diagramAscii: string;
  contentMd: string;
  codeTitle: string;
  codeJava: string;
  codeCpp: string;
  codeTs: string;
  codePython: string;
  commonMistakes: string[];
  practiceLinks: Array<{
    label: string;
    href: string;
    badge: string;
  }>;
}

export interface PatternBeginnerPrimer {
  plainEnglish: string;
  prerequisiteCode: string;
  prerequisiteLabel: string;
  keyPitfall: string;
}

export const DSA_FOUNDATION_MODULES: FoundationModule[] = [
  {
    id: "big-o",
    code: "F1",
    title: "Big-O Time & Space Complexity",
    readTime: "4 min",
    tagline: "Read input constraints like a cheat code before writing a line of code.",
    summary:
      "Big-O measures how fast your algorithm's runtime and memory grow as the input size n increases. In coding interviews and online judges, the Constraints section tells you the exact target complexity.",
    diagramTitle: "Constraint Size -> Target Complexity Cheat Table",
    diagramAscii: `Input n (Constraints)    Max Acceptable Complexity    Typical Pattern
---------------------------------------------------------------------------
n <= 20                  O(2^n) or O(n!)              Recursion / Backtracking
n <= 500                 O(n^3)                       2D DP / Floyd-Warshall
n <= 2,000               O(n^2)                       Nested loops / 2D DP
n <= 100,000 (10^5)      O(n log n) or O(n)           Two Pointers, Sliding Window,
                                                      Hash Map, Heap, Binary Search
n <= 10^9                O(log n) or O(1)             Binary Search / Bitwise Math`,
    contentMd: `**Why Big-O matters:** A modern CPU runs roughly **10^7 to 10^8 simple operations per second**. If \`n = 100,000\` and you write two nested loops (\`O(n^2)\`), your code performs \`10,000,000,000\` operations — guaranteed **Time Limit Exceeded (TLE)**.

- **\`O(1)\` Constant:** Same work regardless of input size (array lookup \`arr[i]\`, HashMap \`get\`, pushing to a stack).
- **\`O(log n)\` Logarithmic:** Cuts the search space in half every step (Binary Search). For \`n = 1,000,000\`, it takes only **20 steps**.
- **\`O(n)\` Linear:** Touches each element a constant number of times (single loop, Two Pointers, Sliding Window).
- **\`O(n log n)\` Linearithmic:** Standard sorting (\`Arrays.sort\`, \`sorted()\`) or pushing \`n\` items into a Heap.
- **\`O(n^2)\` Quadratic:** Checking every pair \`(i, j)\` with nested loops. Great for brute-force intuition, then optimize!
- **Space Complexity:** Counts **extra memory** your code allocates (HashMaps, arrays, AND the **recursion call stack**, which costs \`O(depth)\` space).`,
    codeTitle: "Turning O(n^2) Pair Search into O(n) with a Hash Map",
    codeJava: `// O(n^2) brute force: checks every pair (too slow for n = 10^5)
for (int i = 0; i < nums.length; i++) {
    for (int j = i + 1; j < nums.length; j++) {
        if (nums[i] + nums[j] == target) return new int[]{i, j};
    }
}

// O(n) time, O(n) space: remember seen values in a HashMap
Map<Integer, Integer> seen = new HashMap<>();
for (int i = 0; i < nums.length; i++) {
    int need = target - nums[i];
    if (seen.containsKey(need)) return new int[]{seen.get(need), i};
    seen.put(nums[i], i);
}`,
    codeCpp: `// O(n^2) brute force: checks every pair (too slow for n = 10^5)
for (int i = 0; i < (int)nums.size(); ++i) {
    for (int j = i + 1; j < (int)nums.size(); ++j) {
        if (nums[i] + nums[j] == target) return {i, j};
    }
}

// O(n) time, O(n) space: remember seen values in an unordered_map
unordered_map<int, int> seen;
for (int i = 0; i < (int)nums.size(); ++i) {
    int need = target - nums[i];
    if (seen.count(need)) return {seen[need], i};
    seen[nums[i]] = i;
}`,
    codeTs: `// O(n^2) brute force: checks every pair (too slow for n = 10^5)
for (let i = 0; i < nums.length; i++) {
  for (let j = i + 1; j < nums.length; j++) {
    if (nums[i] + nums[j] === target) return [i, j];
  }
}

// O(n) time, O(n) space: remember seen values in a Map
const seen = new Map<number, number>();
for (let i = 0; i < nums.length; i++) {
  const need = target - nums[i];
  if (seen.has(need)) return [seen.get(need)!, i];
  seen.set(nums[i], i);
}`,
    codePython: `# O(n^2) brute force: checks every pair (too slow for n = 10^5)
for i in range(len(nums)):
    for j in range(i + 1, len(nums)):
        if nums[i] + nums[j] == target:
            return [i, j]

# O(n) time, O(n) space: remember seen values in a dict
seen = {}
for i, num in enumerate(nums):
    need = target - num
    if need in seen:
        return [seen[need], i]
    seen[num] = i`,
    commonMistakes: [
      "Ignoring hidden costs inside loops: calling string concatenation (`s += ch`) or `list.contains()` inside a loop quietly turns O(n) into O(n^2).",
      "Forgetting recursion stack space: a recursive function of depth n uses O(n) space even if you allocate zero arrays.",
      "Dropping different variables incorrectly: iterating over array A (length m) and array B (length n) is O(m + n), not O(n).",
    ],
    practiceLinks: [
      { label: "LC 1 · Two Sum", href: "/problems/two-sum", badge: "Basic" },
      {
        label: "LC 125 · Valid Palindrome",
        href: "/problems/valid-palindrome",
        badge: "Basic",
      },
    ],
  },
  {
    id: "collections",
    code: "F2",
    title: "Essential Collections Cheat Sheet",
    readTime: "4 min",
    tagline: "The 6 built-in data structures you will reach for in 95% of DSA problems.",
    summary:
      "You do not need to memorize obscure library APIs. Mastering dynamic arrays, hash maps, hash sets, stacks/queues, and heaps in your chosen language covers almost every interview problem.",
    diagramTitle: "Which Data Structure Should I Pick?",
    diagramAscii: `Need...                               Use...                 Lookup / Update
------------------------------------------------------------------------------
Fast index access arr[i]              Array / List           O(1)
Count frequencies / key -> value      HashMap / Map / dict   O(1) avg
Check "have I seen this?"             HashSet / Set / set    O(1) avg
Undo last item / match brackets       Stack (LIFO)           O(1)
Process in arrival order / BFS        Queue (FIFO)           O(1)
Always grab smallest or largest       Heap / PriorityQueue   O(log n) push/pop`,
    contentMd: `Before solving pattern problems, make sure you can create, insert, read, and delete in these 6 structures without looking them up:

- **Dynamic Array:** \`ArrayList\` (Java), \`[]\` (TS), \`list\` (Python). Fast append at the end (\`O(1)\`), slow insert/remove in the middle (\`O(n)\`).
- **Hash Map & Hash Set:** Instant \`O(1)\` average membership and frequency counting. Always prefer a \`Set\` over scanning an array with \`.includes()\` / \`.contains()\`.
- **Stack (Last-In, First-Out):** Push and pop from the top in \`O(1)\`. In Java, prefer \`ArrayDeque\` over legacy \`Stack\`.
- **Queue (First-In, First-Out):** Essential for BFS. Avoid \`array.shift()\` (TS) or \`list.pop(0)\` (Python) on huge queues — those are \`O(n)\`; use \`deque.popleft()\` in Python or an index pointer in TS.
- **Min-Heap / Max-Heap:** Keeps the smallest (or largest) element at the top in \`O(log n)\` per insert/remove.`,
    codeTitle: "Core Collection Operations Side-by-Side",
    codeJava: `// 1. Dynamic Array
List<Integer> list = new ArrayList<>();
list.add(10); int first = list.get(0);

// 2. HashMap (frequency counting)
Map<Character, Integer> freq = new HashMap<>();
freq.put(ch, freq.getOrDefault(ch, 0) + 1);

// 3. HashSet
Set<Integer> seen = new HashSet<>();
seen.add(5); boolean has = seen.contains(5);

// 4. Stack & Queue (use ArrayDeque for both!)
Deque<Integer> stack = new ArrayDeque<>();
stack.push(1); int top = stack.pop();
Deque<Integer> queue = new ArrayDeque<>();
queue.offer(1); int front = queue.poll();

// 5. Min-Heap (default) & Max-Heap
PriorityQueue<Integer> minHeap = new PriorityQueue<>();
PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());`,
    codeCpp: `// 1. Dynamic Array
vector<int> list;
list.push_back(10); int first = list[0];

// 2. HashMap (frequency counting)
unordered_map<char, int> freq;
freq[ch]++;

// 3. HashSet
unordered_set<int> seen;
seen.insert(5); bool has = seen.count(5) > 0;

// 4. Stack (LIFO) & Queue (FIFO)
stack<int> st;
st.push(1); int top = st.top(); st.pop();
queue<int> q;
q.push(1); int front = q.front(); q.pop();

// 5. Max-Heap (default in C++!) & Min-Heap
priority_queue<int> maxHeap;
priority_queue<int, vector<int>, greater<int>> minHeap;`,
    codeTs: `// 1. Dynamic Array
const list: number[] = [];
list.push(10); const first = list[0];

// 2. Map (frequency counting)
const freq = new Map<string, number>();
freq.set(ch, (freq.get(ch) ?? 0) + 1);

// 3. Set
const seen = new Set<number>();
seen.add(5); const has = seen.has(5);

// 4. Stack (LIFO) & O(1) Queue via head index
const stack: number[] = [];
stack.push(1); const top = stack.pop();
const queue: number[] = [1]; let head = 0;
const front = queue[head++]; // O(1) dequeue!

// 5. Sorting with numeric comparator (critical in JS/TS!)
nums.sort((a, b) => a - b); // ascending`,
    codePython: `from collections import Counter, defaultdict, deque
import heapq

# 1. Dynamic Array (list)
arr = []
arr.append(10); first = arr[0]

# 2. Dict / Counter (frequency counting)
freq = defaultdict(int)
freq[ch] += 1

# 3. Set
seen = set()
seen.add(5); has = 5 in seen

# 4. Stack (list) & O(1) Queue (deque)
stack = []
stack.append(1); top = stack.pop()
queue = deque([1])
front = queue.popleft()  # O(1) dequeue!

# 5. Min-Heap (default); negate values for Max-Heap
min_heap = []
heapq.heappush(min_heap, 5)
smallest = heapq.heappop(min_heap)`,
    commonMistakes: [
      "JavaScript/TypeScript `nums.sort()` without a comparator sorts numbers ALPHABETICALLY (`[10, 2, 1]` -> `[1, 10, 2]`). Always pass `(a, b) => a - b`.",
      "Java `Integer` comparison with `==` fails for numbers outside `-128..127`. Use `.equals()` when comparing boxed `Integer` objects.",
      "Python `list.pop(0)` shifts every element (`O(n)`). Always use `collections.deque` with `popleft()` for queues.",
    ],
    practiceLinks: [
      {
        label: "LC 217 · Contains Duplicate",
        href: "/problems/contains-duplicate",
        badge: "Basic",
      },
      {
        label: "LC 242 · Valid Anagram",
        href: "/problems/valid-anagram",
        badge: "Basic",
      },
    ],
  },
  {
    id: "arrays-strings-sorting",
    code: "F3",
    title: "Arrays, Strings & Sorting Algorithms",
    readTime: "6 min",
    tagline: "Master arrays, prefix sums, and the sorting algorithms asked in campus exams & interviews.",
    summary:
      "Most interview problems begin with an array or string. Understanding prefix sums, string immutability, and how Merge Sort, Quick Sort, Counting Sort, and built-in Timsort/Introsort work gives you both verbal interview depth and O(n log n) intuition.",
    diagramTitle: "Sorting Algorithms Cheat Table (Campus Exams & Interviews)",
    diagramAscii: `Algorithm        Best         Average      Worst        Space     Stable?   When to Use
-------------------------------------------------------------------------------------------------
Merge Sort       O(n log n)   O(n log n)   O(n log n)   O(n)      Yes       Guaranteed worst-case, linked lists, inversions
Quick Sort       O(n log n)   O(n log n)   O(n^2)       O(log n)  No        Fastest in-place avg; Quickselect for Kth elem
Heap Sort        O(n log n)   O(n log n)   O(n log n)   O(1)      No        Strict O(1) space + guaranteed O(n log n)
Counting Sort    O(n + k)     O(n + k)     O(n + k)     O(k)      Yes       Small integer range k (e.g. 0..255 or letters)
Insertion Sort   O(n)         O(n^2)       O(n^2)       O(1)      Yes       Nearly-sorted or tiny arrays (used inside Timsort)

Prefix Sum (O(1) Range Queries):
  nums   = [ 2,  4,  1,  5 ]  ->  prefix = [ 0, 2, 6, 7, 12 ]
  sum(1..3) = prefix[4] - prefix[1] = 12 - 2 = 10`,
    contentMd: `**Array & String Fundamentals:**
- **In-Place Write Pointer:** Instead of deleting from the middle of an array (\`O(n)\` shift), keep a \`write\` index and compact valid elements forward in one \`O(n)\` pass.
- **String Immutability:** In Java, TypeScript, and Python, building a string inside a loop with \`res += ch\` is \`O(n^2)\`. Use \`StringBuilder\` (Java), array + \`join\` (TS/Python), or mutable \`std::string::push_back\` (C++).
- **Fixed Alphabet Counts:** For lowercase English letters, \`count[c - 'a']\` (size 26) beats a HashMap.

**Sorting Algorithms You Must Know Verbally & Conceptually:**
- **Merge Sort (Divide & Conquer):** Split array in half recursively, sort both halves, merge in \`O(n)\`. Always \`O(n log n)\` and **stable** (preserves order of equal elements), uses \`O(n)\` auxiliary space.
- **Quick Sort (Partitioning):** Pick a pivot, partition smaller elements left and larger right, recurse. \`O(n log n)\` average and in-place, but \`O(n^2)\` worst-case if pivot is poorly chosen (mitigated with random pivot).
- **Built-in Sorts:** Python & Java objects use **Timsort** (stable \`O(n log n)\`); C++ \`std::sort\` uses **Introsort** (Quick + Heap + Insertion, guaranteed \`O(n log n)\`, unstable — use \`std::stable_sort\` if stability matters).`,
    codeTitle: "Merge Sort (Guaranteed O(n log n) Stable Sort) & Custom Sorting",
    codeJava: `// Merge Sort: O(n log n) guaranteed, stable, O(n) space
void mergeSort(int[] a, int l, int r) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSort(a, l, m);
    mergeSort(a, m + 1, r);
    int[] tmp = new int[r - l + 1];
    int i = l, j = m + 1, k = 0;
    while (i <= m && j <= r) tmp[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];
    while (i <= m) tmp[k++] = a[i++];
    while (j <= r) tmp[k++] = a[j++];
    System.arraycopy(tmp, 0, a, l, tmp.length);
}

// Built-in custom comparator (sort intervals by end time)
Arrays.sort(intervals, (x, y) -> Integer.compare(x[1], y[1]));`,
    codeCpp: `// Merge Sort: O(n log n) guaranteed, stable, O(n) space
void mergeSort(vector<int>& a, int l, int r) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSort(a, l, m);
    mergeSort(a, m + 1, r);
    vector<int> tmp;
    int i = l, j = m + 1;
    while (i <= m && j <= r) tmp.push_back(a[i] <= a[j] ? a[i++] : a[j++]);
    while (i <= m) tmp.push_back(a[i++]);
    while (j <= r) tmp.push_back(a[j++]);
    for (int k = 0; k < (int)tmp.size(); ++k) a[l + k] = tmp[k];
}

// Built-in custom comparator (sort intervals by end time)
sort(intervals.begin(), intervals.end(), [](const auto& x, const auto& y) {
    return x[1] < y[1];
});`,
    codeTs: `// Merge Sort: O(n log n) guaranteed, stable, O(n) space
function mergeSort(a: number[]): number[] {
  if (a.length <= 1) return a;
  const m = Math.floor(a.length / 2);
  const left = mergeSort(a.slice(0, m));
  const right = mergeSort(a.slice(m));
  const out: number[] = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    out.push(left[i] <= right[j] ? left[i++] : right[j++]);
  }
  return out.concat(left.slice(i), right.slice(j));
}

// Built-in numeric comparator (always pass comparator in JS/TS!)
intervals.sort((x, y) => x[1] - y[1]);`,
    codePython: `# Merge Sort: O(n log n) guaranteed, stable, O(n) space
def merge_sort(a: list[int]) -> list[int]:
    if len(a) <= 1:
        return a
    m = len(a) // 2
    left, right = merge_sort(a[:m]), merge_sort(a[m:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]

# Built-in Timsort with custom key (sort intervals by end time)
intervals.sort(key=lambda x: x[1])`,
    commonMistakes: [
      "Off-by-one errors on array bounds: the last valid index of an array of length `n` is `n - 1`, and a subarray `[l..r]` inclusive has length `r - l + 1`.",
      "Modifying a list while iterating over it by index — use a separate `write` pointer or build a new result list.",
      "Forgetting empty (`[]`, `\"\"`) or single-element (`[x]`) edge cases before accessing `nums[1]`.",
    ],
    practiceLinks: [
      {
        label: "LC 283 · Move Zeroes",
        href: "/problems/move-zeroes",
        badge: "Basic",
      },
      {
        label: "LC 977 · Squares of a Sorted Array",
        href: "/problems/squares-of-a-sorted-array",
        badge: "Basic",
      },
    ],
  },
  {
    id: "recursion-call-stack",
    code: "F4",
    title: "Recursion & Call Stack (From Zero)",
    readTime: "5 min",
    tagline: "Understand base cases, call stacks, and recursion trees before Backtracking, Trees, and DP.",
    summary:
      "Recursion is simply a function calling itself on a smaller version of the exact same problem. Almost all Trees, Graphs (DFS), Backtracking, and Dynamic Programming solutions are built on this single idea.",
    diagramTitle: "How the Call Stack & Decision Tree Work",
    diagramAscii: `1) Linear Call Stack — factorial(3):
   factorial(3) waits for 3 * factorial(2)
     └─ factorial(2) waits for 2 * factorial(1)
          └─ factorial(1) hits BASE CASE -> returns 1
     └─ returns 2 * 1 = 2
   returns 3 * 2 = 6

2) Branching Decision Tree — Subsets of [1, 2]:
                 []
              /      \\          <- choice for 1: skip or take
            []        [1]
           /  \\      /   \\      <- choice for 2: skip or take
         []   [2]  [1]  [1,2]`,
    contentMd: `Every correct recursive function has just **two mandatory parts**:

1. **Base Case (Stop Condition):** The smallest input whose answer you know immediately without recursing further (e.g., \`n == 0\`, \`node == null\`, or \`index == nums.length\`). Missing this causes **StackOverflowError / RecursionError**.
2. **Recursive Transition (Smaller Subproblem):** Break the current problem into strictly smaller subproblem(s), trust that the recursive call solves them correctly (the *"leap of faith"*), and combine the result.

**How Recursion connects the second half of DSA:**
- **Backtracking (Pattern #7):** Recursion over a **decision tree** where you \`choose -> recurse -> unchoose\` (pop from path) so one shared list explores every branch.
- **Trees DFS (Pattern #8):** A binary tree is literally defined recursively — every node has a smaller left subtree and right subtree.
- **Dynamic Programming (Pattern #10):** Recursion where the same subproblem is solved repeatedly — add a cache (**memoization**) and an exponential \`O(2^n)\` recursion instantly drops to \`O(n)\`!`,
    codeTitle: "From Simple Recursion to Backtracking (Choose -> Recurse -> Unchoose)",
    codeJava: `// 1. Simple recursion: fast power x^n in O(log n)
double fastPow(double x, long n) {
    if (n == 0) return 1.0;          // Base case
    double half = fastPow(x, n / 2); // Smaller subproblem
    return (n % 2 == 0) ? half * half : half * half * x;
}

// 2. Backtracking template: explore all subsets
void dfs(int idx, int[] nums, List<Integer> path, List<List<Integer>> out) {
    if (idx == nums.length) {
        out.add(new ArrayList<>(path)); // Copy snapshot!
        return;
    }
    dfs(idx + 1, nums, path, out);      // Branch 1: skip nums[idx]
    path.add(nums[idx]);                // Choose
    dfs(idx + 1, nums, path, out);      // Branch 2: take nums[idx]
    path.remove(path.size() - 1);       // Unchoose (backtrack)
}`,
    codeCpp: `// 1. Simple recursion: fast power x^n in O(log n)
double fastPow(double x, long long n) {
    if (n == 0) return 1.0;          // Base case
    double half = fastPow(x, n / 2); // Smaller subproblem
    return (n % 2 == 0) ? half * half : half * half * x;
}

// 2. Backtracking template: explore all subsets
void dfs(int idx, vector<int>& nums, vector<int>& path, vector<vector<int>>& out) {
    if (idx == (int)nums.size()) {
        out.push_back(path);         // Copies vector by value in C++!
        return;
    }
    dfs(idx + 1, nums, path, out);   // Branch 1: skip nums[idx]
    path.push_back(nums[idx]);       // Choose
    dfs(idx + 1, nums, path, out);   // Branch 2: take nums[idx]
    path.pop_back();                 // Unchoose (backtrack)
}`,
    codeTs: `// 1. Simple recursion: fast power x^n in O(log n)
function fastPow(x: number, n: number): number {
  if (n === 0) return 1;                      // Base case
  const half = fastPow(x, Math.floor(n / 2)); // Smaller subproblem
  return n % 2 === 0 ? half * half : half * half * x;
}

// 2. Backtracking template: explore all subsets
function dfs(idx: number, nums: number[], path: number[], out: number[][]) {
  if (idx === nums.length) {
    out.push([...path]); // Copy snapshot!
    return;
  }
  dfs(idx + 1, nums, path, out); // Branch 1: skip nums[idx]
  path.push(nums[idx]);          // Choose
  dfs(idx + 1, nums, path, out); // Branch 2: take nums[idx]
  path.pop();                    // Unchoose (backtrack)
}`,
    codePython: `# 1. Simple recursion: fast power x^n in O(log n)
def fast_pow(x: float, n: int) -> float:
    if n == 0:
        return 1.0                  # Base case
    half = fast_pow(x, n // 2)      # Smaller subproblem
    return half * half if n % 2 == 0 else half * half * x

# 2. Backtracking template: explore all subsets
def dfs(idx: int, nums: list[int], path: list[int], out: list[list[int]]):
    if idx == len(nums):
        out.append(path[:])         # Copy snapshot!
        return
    dfs(idx + 1, nums, path, out)   # Branch 1: skip nums[idx]
    path.append(nums[idx])          # Choose
    dfs(idx + 1, nums, path, out)   # Branch 2: take nums[idx]
    path.pop()                      # Unchoose (backtrack)`,
    commonMistakes: [
      "Appending `path` directly to `out` without copying (`out.add(path)` instead of `new ArrayList<>(path)` / `[...path]` / `path[:]`) — every recorded entry ends up empty after backtracking pops everything!",
      "Forgetting to undo (`pop`) a mutation after the recursive call returns.",
      "Trying to trace every single stack frame in your head at once — instead, verify the base case and one level of transition.",
    ],
    practiceLinks: [
      {
        label: "Pattern #7 · Recursion & Backtracking",
        href: "/patterns/backtracking-recursion",
        badge: "Blueprint",
      },
      {
        label: "LC 78 · Subsets",
        href: "/problems/subsets",
        badge: "Basic",
      },
    ],
  },
  {
    id: "linked-lists-trees",
    code: "F5",
    title: "Nodes, Linked Lists & Binary Trees",
    readTime: "4 min",
    tagline: "Visualize references/pointers so ListNode and TreeNode never feel mysterious.",
    summary:
      "Unlike arrays (which sit side by side in memory), Linked Lists and Trees connect small node objects using references (`next`, `left`, `right`). Once you draw boxes and arrows, every pointer problem becomes mechanical.",
    diagramTitle: "Box-and-Arrow Memory Mental Model",
    diagramAscii: `Linked List (each node points to the next node or null):
  [dummy] -> [ 1 | * ] -> [ 2 | * ] -> [ 3 | null ]
                ^head

Binary Tree (each node has up to 2 children: left & right):
          [ 4 ]           <- root (depth 0)
         /     \\
      [ 2 ]   [ 7 ]       <- level 1
      /   \\
   [ 1 ] [ 3 ]            <- leaves (left == null && right == null)`,
    contentMd: `Before tackling Pattern #6 (*Linked Lists*) and Pattern #8 (*Trees*), internalize these 4 habits:

- **Always Draw Before Coding:** On paper, draw boxes and arrows for 3 nodes. Re-wiring a linked list without saving \`next = curr.next\` first loses the rest of the list forever!
- **Use a Dummy Head Node:** Whenever the head of a linked list might change (deleting a node, merging two lists, reversing a segment), create \`dummy = new ListNode(0, head)\` and return \`dummy.next\`. It eliminates special \`if (head == null)\` edge cases.
- **Two Ways to Walk Any Tree:**
  - **DFS (Depth-First Search — Recursion):** Go deep down \`left\` and \`right\` subtrees; ideal for height, path sums, validating BSTs, and LCA.
  - **BFS (Breadth-First Search — Queue):** Process one level at a time by freezing \`levelSize = queue.size()\` at the start of each loop; ideal for level-order traversal and minimum depth.
- **Null Check First:** Always check \`if (node == null)\` before reading \`node.val\` or \`node.left\`.`,
    codeTitle: "Linked List Dummy Head & Tree DFS / BFS Skeleton",
    codeJava: `// Linked List traversal with a dummy head
ListNode dummy = new ListNode(0);
dummy.next = head;
ListNode curr = dummy;
while (curr.next != null) {
    curr = curr.next;
}

// Binary Tree DFS (recursive height)
int maxDepth(TreeNode root) {
    if (root == null) return 0;
    return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}`,
    codeCpp: `// Linked List traversal with a dummy head
ListNode dummy(0, head);
ListNode* curr = &dummy;
while (curr->next != nullptr) {
    curr = curr->next;
}

// Binary Tree DFS (recursive height)
int maxDepth(TreeNode* root) {
    if (!root) return 0;
    return 1 + max(maxDepth(root->left), maxDepth(root->right));
}`,
    codeTs: `// Linked List traversal with a dummy head
const dummy = new ListNode(0, head);
let curr: ListNode | null = dummy;
while (curr.next !== null) {
  curr = curr.next;
}

// Binary Tree DFS (recursive height)
function maxDepth(root: TreeNode | null): number {
  if (root === null) return 0;
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}`,
    codePython: `# Linked List traversal with a dummy head
dummy = ListNode(0, head)
curr = dummy
while curr.next is not None:
    curr = curr.next

# Binary Tree DFS (recursive height)
def max_depth(root: Optional[TreeNode]) -> int:
    if root is None:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))`,
    commonMistakes: [
      "Overwriting `curr.next` before saving the old `curr.next` into a temporary variable `nextTemp`.",
      "Checking `fast.next.next` in Fast/Slow pointer loops without first verifying `fast != null && fast.next != null`.",
      "Forgetting `int size = queue.size()` in Tree BFS — reading `queue.size()` inside the `for` condition mixes nodes from the next level into the current level.",
    ],
    practiceLinks: [
      {
        label: "LC 206 · Reverse Linked List",
        href: "/problems/reverse-linked-list",
        badge: "Basic",
      },
      {
        label: "LC 104 · Maximum Depth of Binary Tree",
        href: "/problems/maximum-depth-of-binary-tree",
        badge: "Basic",
      },
    ],
  },
  {
    id: "graphs-heaps-workflow",
    code: "F6",
    title: "Graphs, Heaps & How to Study on Invaria",
    readTime: "4 min",
    tagline: "Understand graphs vs trees, priority queues, and the exact workflow to actually retain DSA.",
    summary:
      "A graph is simply a tree that is allowed to have cycles and multiple disconnected pieces. Pair that insight with a disciplined 5-step practice loop and you can solve unfamiliar problems in real interviews.",
    diagramTitle: "Adjacency List vs 2D Grid + Study Loop",
    diagramAscii: `Graph Representations:
  1) Adjacency List:  0 -> [1, 2],  1 -> [2],  2 -> [0]   (directed or undirected)
  2) 2D Grid Graph:   cell (r, c) has 4 neighbors: (r±1, c), (r, c±1)
  * KEY RULE: Unlike trees, graphs can have CYCLES -> ALWAYS track visited!

Your 5-Step Invaria Practice Loop:
  [1. Read & Dry-Run] -> [2. Try 15-20m Solo] -> [3. Unlock 1 Hint / Run]
                                                         |
  [5. Move to Next Problem]  <--  [4. Submit & Review Complexity]`,
    contentMd: `**Graphs in 30 seconds:**
- Every graph problem is either an **adjacency list** (nodes \`0..n-1\` + \`edges\`) or an **implicit 2D grid** (islands, mazes, shortest paths).
- Because graphs can loop back on themselves, **mark a node \`visited\` the moment you push it onto the queue/stack** — never wait until you pop it (otherwise duplicates explode memory).
- **BFS** finds the **shortest path** in unweighted graphs; **DFS** explores connected components and detects cycles.

**Heaps in 30 seconds:**
- Whenever a problem asks for the **Top-K**, **K-th largest/smallest**, or repeatedly grabbing the **current maximum/minimum**, think **Heap (Priority Queue)** instead of re-sorting the whole array every step.

**How a Complete Beginner Should Use Invaria:**
1. Follow patterns in order **#1 → #16** (don't jump straight to Hard DP on Day 1!).
2. Open a Pattern's **Blueprint** first — read the *Concept Primer*, *Mental Model*, and *Template*.
3. Solve all **Basic** and **Easy** problems in that pattern before tackling **Medium**.
4. Use the **Scratchpad** to trace Example 1 by hand before typing code.
5. Only unlock **Hints** one tier at a time, and use **Ask AI** after your first test run to understand *why* something worked or failed.`,
    codeTitle: "Graph BFS Template with Visited Guard (Works on Any Unweighted Graph)",
    codeJava: `// Build undirected adjacency list from edges
List<List<Integer>> adj = new ArrayList<>();
for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
for (int[] e : edges) {
    adj.get(e[0]).add(e[1]);
    adj.get(e[1]).add(e[0]);
}

// BFS shortest path from start
Deque<Integer> q = new ArrayDeque<>();
boolean[] visited = new boolean[n];
q.offer(start);
visited[start] = true; // Mark visited ON ENQUEUE!
while (!q.isEmpty()) {
    int node = q.poll();
    for (int nei : adj.get(node)) {
        if (!visited[nei]) {
            visited[nei] = true;
            q.offer(nei);
        }
    }
}`,
    codeCpp: `// Build undirected adjacency list from edges
vector<vector<int>> adj(n);
for (auto& e : edges) {
    adj[e[0]].push_back(e[1]);
    adj[e[1]].push_back(e[0]);
}

// BFS shortest path from start
queue<int> q;
vector<bool> visited(n, false);
q.push(start);
visited[start] = true; // Mark visited ON ENQUEUE!
while (!q.empty()) {
    int node = q.front(); q.pop();
    for (int nei : adj[node]) {
        if (!visited[nei]) {
            visited[nei] = true;
            q.push(nei);
        }
    }
}`,
    codeTs: `// Build undirected adjacency list from edges
const adj: number[][] = Array.from({ length: n }, () => []);
for (const [u, v] of edges) {
  adj[u].push(v);
  adj[v].push(u);
}

// BFS shortest path from start
const q: number[] = [start];
const visited = new Set<number>([start]); // Mark visited ON ENQUEUE!
let head = 0;
while (head < q.length) {
  const node = q[head++];
  for (const nei of adj[node]) {
    if (!visited.has(nei)) {
      visited.add(nei);
      q.push(nei);
    }
  }
}`,
    codePython: `from collections import deque

# Build undirected adjacency list from edges
adj = [[] for _ in range(n)]
for u, v in edges:
    adj[u].append(v)
    adj[v].append(u)

# BFS shortest path from start
q = deque([start])
visited = {start}  # Mark visited ON ENQUEUE!
while q:
    node = q.popleft()
    for nei in adj[node]:
        if nei not in visited:
            visited.add(nei)
            q.append(nei)`,
    commonMistakes: [
      "Marking a node visited when popping from a BFS queue instead of when pushing — causes the same node to be enqueued many times.",
      "Assuming a graph is fully connected: always loop `for (int i = 0; i < n; i++)` to visit disconnected components.",
      "Memorizing full solutions instead of pattern templates — always ask 'why did this pointer/state transition work?'",
    ],
    practiceLinks: [
      {
        label: "Start Pattern #1 · Two Pointers",
        href: "/patterns/two-pointers",
        badge: "Start Here",
      },
      {
        label: "LC 200 · Number of Islands",
        href: "/problems/number-of-islands",
        badge: "Graph Classic",
      },
    ],
  },
];

export const PATTERN_BEGINNER_PRIMERS: Record<string, PatternBeginnerPrimer> = {
  "two-pointers": {
    plainEnglish:
      "Instead of checking every pair with two nested loops (O(n^2)), place two index variables on an array or string and move them inward or forward together in a single O(n) pass.",
    prerequisiteCode: "F3",
    prerequisiteLabel: "F3 · Arrays, Strings & Sorting",
    keyPitfall:
      "Moving both pointers blindly or forgetting to check `left < right` inside inner skip loops (like skipping spaces or duplicate values).",
  },
  "sliding-window": {
    plainEnglish:
      "Maintain a contiguous slice `[left..right]` that stretches right to include new elements and shrinks from the left whenever a constraint (sum, distinct count, or length) breaks.",
    prerequisiteCode: "F1",
    prerequisiteLabel: "F1 · Big-O & Linear Scans",
    keyPitfall:
      "Using `if` instead of `while` when shrinking `left`, or forgetting to decrement/remove `nums[left]` from your frequency map before incrementing `left`.",
  },
  "hashmap-frequency": {
    plainEnglish:
      "Trade O(n) extra memory for instant O(1) lookups by storing values, counts, or prefix sums you have already seen instead of scanning backwards through the array.",
    prerequisiteCode: "F2",
    prerequisiteLabel: "F2 · Essential Collections",
    keyPitfall:
      "Initializing prefix-sum maps without `{0: 1}` (or `{0: -1}` for longest length), which misses valid subarrays starting at index 0.",
  },
  "monotonic-stack": {
    plainEnglish:
      "A stack kept strictly increasing or decreasing so that whenever a new element breaks the order, you immediately discover the 'next greater' or 'next smaller' element for everything popped.",
    prerequisiteCode: "F2",
    prerequisiteLabel: "F2 · Stack & Queue Basics",
    keyPitfall:
      "Pushing raw values instead of **indices** onto the stack — storing indices gives you BOTH the value (`nums[i]`) AND the distance/width (`i - top`).",
  },
  "binary-search": {
    plainEnglish:
      "Whenever data is sorted (or a yes/no condition flips cleanly from `false` to `true` at one threshold), test the midpoint and throw away half the search space every step in O(log n).",
    prerequisiteCode: "F1",
    prerequisiteLabel: "F1 · Big-O Logarithmic Time",
    keyPitfall:
      "Infinite loops caused by mismatched loop bounds (`lo < hi` vs `lo <= hi`) and updates (`hi = mid` vs `hi = mid - 1`), or integer overflow in `(lo + hi) / 2` (prefer `lo + (hi - lo) / 2`).",
  },
  "linked-list": {
    plainEnglish:
      "Nodes chained together via `.next` pointers rather than contiguous array slots. Rewiring pointers carefully (and using a dummy head or slow/fast pointers) solves problems in O(1) extra space.",
    prerequisiteCode: "F5",
    prerequisiteLabel: "F5 · Nodes & Linked Lists",
    keyPitfall:
      "Losing the rest of the list by overwriting `curr.next` before saving `next = curr.next`, or dereferencing `fast.next.next` when `fast.next` is null.",
  },
  "backtracking-recursion": {
    plainEnglish:
      "Build answers one step at a time down a recursive decision tree: pick a valid choice, recurse to finish the rest, then undo (pop) that choice so the next branch starts clean.",
    prerequisiteCode: "F4",
    prerequisiteLabel: "F4 · Recursion & Call Stack",
    keyPitfall:
      "Adding a reference to `path` directly into `results` without cloning it first, or forgetting to sort before skipping duplicates (`if (i > start && nums[i] == nums[i - 1]) continue`).",
  },
  "trees-dfs-bfs": {
    plainEnglish:
      "A tree is a hierarchical network of `TreeNode`s with no cycles. Solve bottom-up/top-down questions recursively (DFS) and level-by-level questions with a queue (BFS).",
    prerequisiteCode: "F5",
    prerequisiteLabel: "F5 · Nodes & Binary Trees",
    keyPitfall:
      "Confusing a single node's local height with a global best answer (like Diameter), or forgetting to snapshot `queue.size()` before iterating a BFS level.",
  },
  "graphs-traversal": {
    plainEnglish:
      "Nodes connected by arbitrary edges (or cells in a 2D grid). Use DFS for exploring components/cycles, BFS for unweighted shortest paths, and Kahn's in-degree queue for dependency ordering.",
    prerequisiteCode: "F6",
    prerequisiteLabel: "F6 · Graphs & Visited Guard",
    keyPitfall:
      "Forgetting a `visited` set (causing infinite recursion/loops on cycles) or marking nodes visited on pop instead of on push in BFS.",
  },
  "dynamic-programming": {
    plainEnglish:
      "When a recursive solution solves the exact same smaller subproblem over and over, save each subproblem's answer in a 1D array `dp[i]` (bottom-up) or cache (top-down) to run in polynomial time.",
    prerequisiteCode: "F4",
    prerequisiteLabel: "F4 · Recursion -> Memoization",
    keyPitfall:
      "Writing transitions before clearly stating in English what `dp[i]` represents (e.g., 'max loot from houses 0..i') and verifying base cases `dp[0]` and `dp[1]`.",
  },
  "intervals-greedy": {
    plainEnglish:
      "Sort ranges by start or end time so overlapping intervals become adjacent, then make the locally optimal choice (merge, keep earliest finish, or extend furthest reach) in one pass.",
    prerequisiteCode: "F3",
    prerequisiteLabel: "F3 · Sorting & Comparators",
    keyPitfall:
      "Sorting by start time when the problem actually needs earliest **end** time (e.g., minimizing removed overlapping intervals).",
  },
  "heaps-priority-queue": {
    plainEnglish:
      "A binary tree backed by an array that always keeps the smallest (min-heap) or largest (max-heap) element at the top in O(log n) per push/pop — ideal for Top-K and streaming problems.",
    prerequisiteCode: "F2",
    prerequisiteLabel: "F2 · PriorityQueue / heapq",
    keyPitfall:
      "Using a max-heap of size n when a min-heap capped at size k gives faster O(n log k) time and O(k) space for 'K-th largest' problems.",
  },
  "dp-2d-advanced": {
    plainEnglish:
      "Extend 1D DP to a 2D table `dp[i][j]` whenever a subproblem depends on TWO indices — such as grid coordinates `(r, c)`, prefixes of two strings `(s1[0..i], s2[0..j])`, or `(day, holdingState)`.",
    prerequisiteCode: "F4",
    prerequisiteLabel: "F4 · Recursion & Subproblems",
    keyPitfall:
      "Off-by-one table dimensions: for two strings of lengths `m` and `n`, allocate `(m + 1) x (n + 1)` so row 0 and col 0 cleanly represent empty-string base cases.",
  },
  "graphs-advanced": {
    plainEnglish:
      "Upgrade basic BFS/DFS with specialized tools: Union-Find (DSU) for dynamic connectivity, Dijkstra (min-heap) for weighted shortest paths, and Prim/Kruskal for minimum spanning trees.",
    prerequisiteCode: "F6",
    prerequisiteLabel: "F6 · Graphs & Heaps Basics",
    keyPitfall:
      "Using standard BFS on weighted edges (use Dijkstra instead) or forgetting to skip stale `(dist > best[node])` entries popped from Dijkstra's priority queue.",
  },
  "tries-prefix": {
    plainEnglish:
      "A character-by-character prefix tree where shared word prefixes share the same nodes, making prefix search, autocomplete, and dictionary word matching O(wordLength) independent of dictionary size.",
    prerequisiteCode: "F5",
    prerequisiteLabel: "F5 · Tree Nodes & References",
    keyPitfall:
      "Forgetting an `isEndOfWord` flag on Trie nodes, which makes prefixes like `\"ap\"` falsely look like complete stored words like `\"apple\"`.",
  },
  "bit-manipulation": {
    plainEnglish:
      "Operate directly on an integer's binary 0s and 1s using AND (`&`), OR (`|`), XOR (`^`), and shifts (`<<`, `>>`) for O(1) space tricks like canceling pairs (`x ^ x == 0`) and clearing the lowest set bit (`n & (n - 1)`).",
    prerequisiteCode: "F1",
    prerequisiteLabel: "F1 · Big-O & O(1) Space",
    keyPitfall:
      "Operator precedence bugs: bitwise operators like `&` and `^` have LOWER precedence than `==` in Java/TS/Python — always wrap `(n & 1) == 0` in parentheses!",
  },
};
