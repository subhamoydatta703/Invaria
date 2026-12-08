import type { ProblemSeed } from "./seed-problems-part1";

export const PROBLEMS_PART_2: ProblemSeed[] = [
  // ==================== 6. LINKED LIST ====================
  {
    slug: "reverse-linked-list",
    patternSlug: "linked-list",
    leetcodeNumber: 206,
    leetcodeUrl: "https://leetcode.com/problems/reverse-linked-list/",
    title: "Reverse Linked List",
    difficulty: "Easy",
    orderInPattern: 1,
    twinProblemSlug: "merge-two-sorted-lists",
    statementMd: `Given the \`head\` of a singly linked list, reverse the direction of all next pointers and return the new head of the reversed list.

*(Note: \`ListNode\` is pre-defined with \`val\` and \`next\`.)*`,
    constraints: [
      "0 <= number of nodes <= 5000",
      "-5000 <= Node.val <= 5000",
    ],
    examples: [
      { input: "head = [1, 2, 3, 4, 5]", output: "[5, 4, 3, 2, 1]" },
      { input: "head = []", output: "[]" },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Before overwriting `curr.next`, you must save a reference to the remaining unreversed tail.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "At the start of each loop iteration, `prev` is the head of the already-reversed prefix and `curr` is the head of the remaining suffix.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "Initialize `prev = null`, `curr = head`. While `curr != null`: save `next = curr.next`, set `curr.next = prev`, advance `prev = curr`, `curr = next`. Return `prev`.",
      },
    ],
    starterCode: {
      java: `class Solution {
    public ListNode reverseList(ListNode head) {
        // Write your solution here
        return null;
    }
}`,
      typescript: `export function reverseList(head: ListNode | null): ListNode | null {
  // Write your solution here
  return null;
}`,
      python: `def reverse_list(head: Optional[ListNode]) -> Optional[ListNode]:
    # Write your solution here
    return None`,
    },
    testCases: [
      { id: "t1", label: "Five nodes", args: [[1, 2, 3, 4, 5]], expected: [5, 4, 3, 2, 1] },
      { id: "t2", label: "Two nodes", args: [[1, 2]], expected: [2, 1] },
      { id: "t3", label: "Empty list", args: [[]], expected: [] },
      { id: "t4", label: "Single node", args: [[42]], expected: [42], isHidden: true },
    ],
    driverMeta: {
      functionName: "reverseList",
      pythonFunctionName: "reverse_list",
      params: [{ name: "head", type: "ListNode" }],
      returnType: "ListNode",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    approachSummary: "Iterative three-pointer rewiring (`prev`, `curr`, `next`).",
  },
  {
    slug: "merge-two-sorted-lists",
    patternSlug: "linked-list",
    leetcodeNumber: 21,
    leetcodeUrl: "https://leetcode.com/problems/merge-two-sorted-lists/",
    title: "Merge Two Sorted Lists",
    difficulty: "Easy",
    orderInPattern: 2,
    twinProblemSlug: "linked-list-cycle",
    statementMd: `Given the heads of two sorted singly linked lists \`list1\` and \`list2\`, splice their nodes together into a single sorted linked list and return its head.`,
    constraints: [
      "0 <= number of nodes in each list <= 50",
      "-100 <= Node.val <= 100",
      "Both lists are sorted in non-decreasing order.",
    ],
    examples: [
      { input: "list1 = [1, 2, 4], list2 = [1, 3, 4]", output: "[1, 1, 2, 3, 4, 4]" },
      { input: "list1 = [], list2 = [0]", output: "[0]" },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Create a sentinel `dummy` node so you never need special-case logic for choosing the initial head.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "`tail` always points to the last node of the merged prefix. Attach whichever of `list1` or `list2` has the smaller value.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "While both lists are non-null, attach the smaller node to `tail.next` and advance that list and `tail`. After the loop, attach whichever list remains non-null and return `dummy.next`.",
      },
    ],
    starterCode: {
      java: `class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        // Write your solution here
        return null;
    }
}`,
      typescript: `export function mergeTwoLists(list1: ListNode | null, list2: ListNode | null): ListNode | null {
  // Write your solution here
  return null;
}`,
      python: `def merge_two_lists(list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:
    # Write your solution here
    return None`,
    },
    testCases: [
      { id: "t1", label: "Interleaved", args: [[1, 2, 4], [1, 3, 4]], expected: [1, 1, 2, 3, 4, 4] },
      { id: "t2", label: "Both empty", args: [[], []], expected: [] },
      { id: "t3", label: "One empty", args: [[], [0]], expected: [0] },
      { id: "t4", label: "Disjoint ranges", args: [[1, 2], [5, 6, 7]], expected: [1, 2, 5, 6, 7], isHidden: true },
    ],
    driverMeta: {
      functionName: "mergeTwoLists",
      pythonFunctionName: "merge_two_lists",
      params: [
        { name: "list1", type: "ListNode" },
        { name: "list2", type: "ListNode" },
      ],
      returnType: "ListNode",
    },
    timeComplexity: "O(m + n)",
    spaceComplexity: "O(1)",
    approachSummary: "Dummy sentinel head + tail pointer splicing nodes in ascending order.",
  },
  {
    slug: "linked-list-cycle",
    patternSlug: "linked-list",
    leetcodeNumber: 141,
    leetcodeUrl: "https://leetcode.com/problems/linked-list-cycle/",
    title: "Linked List Cycle",
    difficulty: "Easy",
    orderInPattern: 3,
    twinProblemSlug: "reverse-linked-list",
    statementMd: `Given the \`head\` of a singly linked list, determine whether the list contains a cycle (some node can be reached again by continuously following \`next\`).

Return \`true\` if a cycle exists, otherwise \`false\`. Aim for **O(1)** extra memory.`,
    constraints: [
      "0 <= number of nodes <= 10^4",
      "-10^5 <= Node.val <= 10^5",
    ],
    examples: [
      { input: "head = [3, 2, 0, -4], cyclePos = 1", output: "true" },
      { input: "head = [1, 2], cyclePos = -1", output: "false" },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Think of two runners on a track moving at different speeds: 1 step vs 2 steps per turn.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "If there is no cycle, `fast` reaches `null`. If there is a cycle, `fast` closes the gap by 1 node every step inside the cycle, so `slow` and `fast` MUST meet.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "Start `slow = head`, `fast = head`. While `fast != null && fast.next != null`: move `slow = slow.next`, `fast = fast.next.next`. If `slow == fast`, return `true`. Otherwise return `false`.",
      },
    ],
    starterCode: {
      java: `class Solution {
    public boolean hasCycle(ListNode head) {
        // Write your solution here
        return false;
    }
}`,
      typescript: `export function hasCycle(head: ListNode | null): boolean {
  // Write your solution here
  return false;
}`,
      python: `def has_cycle(head: Optional[ListNode]) -> bool:
    # Write your solution here
    return False`,
    },
    testCases: [
      { id: "t1", label: "Cycle at index 1", args: [{ values: [3, 2, 0, -4], pos: 1 }], expected: true },
      { id: "t2", label: "Cycle at head", args: [{ values: [1, 2], pos: 0 }], expected: true },
      { id: "t3", label: "No cycle", args: [{ values: [1, 2, 3], pos: -1 }], expected: false },
      { id: "t4", label: "Empty list", args: [{ values: [], pos: -1 }], expected: false, isHidden: true },
      { id: "t5", label: "Self loop", args: [{ values: [7], pos: 0 }], expected: true, isHidden: true },
    ],
    driverMeta: {
      functionName: "hasCycle",
      pythonFunctionName: "has_cycle",
      params: [{ name: "head", type: "ListNodeCycle" }],
      returnType: "boolean",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    approachSummary: "Floyd's tortoise-and-hare fast/slow pointer cycle detection.",
  },

  // ==================== 7. TREES (DFS & BFS) ====================
  {
    slug: "maximum-depth-of-binary-tree",
    patternSlug: "trees-dfs-bfs",
    leetcodeNumber: 104,
    leetcodeUrl: "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
    title: "Maximum Depth of Binary Tree",
    difficulty: "Easy",
    orderInPattern: 1,
    twinProblemSlug: "invert-binary-tree",
    statementMd: `Given the \`root\` of a binary tree, return its **maximum depth** — the number of nodes along the longest path from the root node down to the farthest leaf node.

*(Note: \`TreeNode\` is pre-defined with \`val\`, \`left\`, and \`right\`.)*`,
    constraints: [
      "0 <= number of nodes <= 10^4",
      "-100 <= Node.val <= 100",
    ],
    examples: [
      { input: "root = [3, 9, 20, null, null, 15, 7]", output: "3" },
      { input: "root = [1, null, 2]", output: "2" },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "If you already knew the maximum depth of `root.left` and `root.right`, how would you compute the depth of `root`?",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "An empty subtree (`null`) has depth `0`. Every non-null node adds `1` to the taller of its two child subtrees.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "Base case: `if (root == null) return 0`. Recursive step: `return 1 + Math.max(maxDepth(root.left), maxDepth(root.right))`.",
      },
    ],
    starterCode: {
      java: `class Solution {
    public int maxDepth(TreeNode root) {
        // Write your solution here
        return 0;
    }
}`,
      typescript: `export function maxDepth(root: TreeNode | null): number {
  // Write your solution here
  return 0;
}`,
      python: `def max_depth(root: Optional[TreeNode]) -> int:
    # Write your solution here
    return 0`,
    },
    testCases: [
      { id: "t1", label: "Balanced depth 3", args: [[3, 9, 20, null, null, 15, 7]], expected: 3 },
      { id: "t2", label: "Right skewed", args: [[1, null, 2]], expected: 2 },
      { id: "t3", label: "Empty tree", args: [[]], expected: 0 },
      { id: "t4", label: "Single root", args: [[99]], expected: 1, isHidden: true },
    ],
    driverMeta: {
      functionName: "maxDepth",
      pythonFunctionName: "max_depth",
      params: [{ name: "root", type: "TreeNode" }],
      returnType: "int",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(h)",
    approachSummary: "Post-order DFS combining `1 + max(leftDepth, rightDepth)`.",
  },
  {
    slug: "invert-binary-tree",
    patternSlug: "trees-dfs-bfs",
    leetcodeNumber: 226,
    leetcodeUrl: "https://leetcode.com/problems/invert-binary-tree/",
    title: "Invert Binary Tree",
    difficulty: "Easy",
    orderInPattern: 2,
    twinProblemSlug: "binary-tree-level-order",
    statementMd: `Given the \`root\` of a binary tree, mirror the tree horizontally (swap the left and right child of every node) and return its root.`,
    constraints: [
      "0 <= number of nodes <= 100",
      "-100 <= Node.val <= 100",
    ],
    examples: [
      { input: "root = [4, 2, 7, 1, 3, 6, 9]", output: "[4, 7, 2, 9, 6, 3, 1]" },
      { input: "root = [2, 1, 3]", output: "[2, 3, 1]" },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Inverting a tree means swapping the root's left and right children, and recursively inverting both subtrees.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "Whether you swap before or after the recursive calls, remember to store one child in a temporary variable before reassigning.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "If `root == null` return `null`. Swap `root.left` and `root.right`, recurse on both, and return `root`.",
      },
    ],
    starterCode: {
      java: `class Solution {
    public TreeNode invertTree(TreeNode root) {
        // Write your solution here
        return null;
    }
}`,
      typescript: `export function invertTree(root: TreeNode | null): TreeNode | null {
  // Write your solution here
  return null;
}`,
      python: `def invert_tree(root: Optional[TreeNode]) -> Optional[TreeNode]:
    # Write your solution here
    return None`,
    },
    testCases: [
      { id: "t1", label: "Full tree", args: [[4, 2, 7, 1, 3, 6, 9]], expected: [4, 7, 2, 9, 6, 3, 1] },
      { id: "t2", label: "Three nodes", args: [[2, 1, 3]], expected: [2, 3, 1] },
      { id: "t3", label: "Empty tree", args: [[]], expected: [] },
      { id: "t4", label: "Asymmetric", args: [[1, 2]], expected: [1, null, 2], isHidden: true },
    ],
    driverMeta: {
      functionName: "invertTree",
      pythonFunctionName: "invert_tree",
      params: [{ name: "root", type: "TreeNode" }],
      returnType: "TreeNode",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(h)",
    approachSummary: "Recursive DFS swapping `left` and `right` references at every node.",
  },
  {
    slug: "binary-tree-level-order",
    patternSlug: "trees-dfs-bfs",
    leetcodeNumber: 102,
    leetcodeUrl: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
    title: "Binary Tree Level Order Traversal",
    difficulty: "Medium",
    orderInPattern: 3,
    twinProblemSlug: "maximum-depth-of-binary-tree",
    statementMd: `Given the \`root\` of a binary tree, return the values of its nodes grouped **level by level** from top to bottom, left to right.`,
    constraints: [
      "0 <= number of nodes <= 2000",
      "-1000 <= Node.val <= 1000",
    ],
    examples: [
      { input: "root = [3, 9, 20, null, null, 15, 7]", output: "[[3], [9, 20], [15, 7]]" },
      { input: "root = []", output: "[]" },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Use a FIFO queue (BFS) to visit nodes level by level.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "At the start of each outer loop iteration, the queue contains ALL nodes of the current level and nothing else. Snapshot `levelSize = queue.size()`.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "If `root == null` return empty list. Enqueue `root`. While queue not empty, loop `levelSize` times: dequeue node, append `node.val` to current level list, enqueue non-null left and right children.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        // Write your solution here
        return new ArrayList<>();
    }
}`,
      typescript: `export function levelOrder(root: TreeNode | null): number[][] {
  // Write your solution here
  return [];
}`,
      python: `def level_order(root: Optional[TreeNode]) -> list[list[int]]:
    # Write your solution here
    return []`,
    },
    testCases: [
      { id: "t1", label: "Three levels", args: [[3, 9, 20, null, null, 15, 7]], expected: [[3], [9, 20], [15, 7]] },
      { id: "t2", label: "Single node", args: [[1]], expected: [[1]] },
      { id: "t3", label: "Empty tree", args: [[]], expected: [] },
      { id: "t4", label: "Left chain", args: [[1, 2, null, 3]], expected: [[1], [2], [3]], isHidden: true },
    ],
    driverMeta: {
      functionName: "levelOrder",
      pythonFunctionName: "level_order",
      params: [{ name: "root", type: "TreeNode" }],
      returnType: "int[][]",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(w)",
    approachSummary: "Queue-based BFS snapshotting `queue.size()` per level.",
  },

  // ==================== 8. GRAPHS ====================
  {
    slug: "number-of-islands",
    patternSlug: "graphs-traversal",
    leetcodeNumber: 200,
    leetcodeUrl: "https://leetcode.com/problems/number-of-islands/",
    title: "Number of Islands",
    difficulty: "Medium",
    orderInPattern: 1,
    twinProblemSlug: "course-schedule",
    statementMd: `Given an \`m x n\` 2D grid of characters where \`'1'\` represents land and \`'0'\` represents water, return the total number of distinct **islands**.

An island is a group of \`'1'\` cells connected horizontally or vertically (4-directionally).`,
    constraints: [
      "1 <= m, n <= 300",
      "grid[r][c] is either '0' or '1'.",
    ],
    examples: [
      {
        input: 'grid = [["1","1","0","0"],["1","1","0","0"],["0","0","1","0"],["0","0","0","1"]]',
        output: "3",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Each island is a connected component in an implicit 4-neighbor grid graph.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "Whenever you encounter an unvisited `'1'`, increment `islands` and flood-fill (DFS or BFS) the entire component by sinking visited cells to `'0'`.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "Scan every `(r, c)`. When `grid[r][c] == '1'`, `count++` and run `dfs(r, c)` which bounds-checks, checks `grid[r][c] == '1'`, marks `'0'`, and recurses on the 4 orthogonal neighbors.",
      },
    ],
    starterCode: {
      java: `class Solution {
    public int numIslands(char[][] grid) {
        // Write your solution here
        return 0;
    }
}`,
      typescript: `export function numIslands(grid: string[][]): number {
  // Write your solution here
  return 0;
}`,
      python: `def num_islands(grid: list[list[str]]) -> int:
    # Write your solution here
    return 0`,
    },
    testCases: [
      {
        id: "t1",
        label: "Three islands",
        args: [[["1", "1", "0", "0"], ["1", "1", "0", "0"], ["0", "0", "1", "0"], ["0", "0", "0", "1"]]],
        expected: 3,
      },
      {
        id: "t2",
        label: "One large island",
        args: [[["1", "1", "1"], ["0", "1", "0"], ["1", "1", "1"]]],
        expected: 1,
      },
      {
        id: "t3",
        label: "All water",
        args: [[["0", "0"], ["0", "0"]]],
        expected: 0,
        isHidden: true,
      },
    ],
    driverMeta: {
      functionName: "numIslands",
      pythonFunctionName: "num_islands",
      params: [{ name: "grid", type: "char[][]" }],
      returnType: "int",
    },
    timeComplexity: "O(m * n)",
    spaceComplexity: "O(m * n)",
    approachSummary: "Count connected components by flood-filling each discovered `'1'` cell via DFS/BFS.",
  },
  {
    slug: "course-schedule",
    patternSlug: "graphs-traversal",
    leetcodeNumber: 207,
    leetcodeUrl: "https://leetcode.com/problems/course-schedule/",
    title: "Course Schedule",
    difficulty: "Medium",
    orderInPattern: 2,
    twinProblemSlug: "number-of-islands",
    statementMd: `There are \`numCourses\` courses labeled \`0\` to \`numCourses - 1\`. You are given a list of prerequisite pairs \`[course, prereq]\`, meaning you must complete \`prereq\` before taking \`course\`.

Return \`true\` if it is possible to finish all courses, or \`false\` if a circular dependency makes it impossible.`,
    constraints: [
      "1 <= numCourses <= 2000",
      "0 <= prerequisites.length <= 5000",
      "All prerequisite pairs are distinct.",
    ],
    examples: [
      { input: "numCourses = 2, prerequisites = [[1, 0]]", output: "true" },
      { input: "numCourses = 2, prerequisites = [[1, 0], [0, 1]]", output: "false" },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Model prerequisites as directed edges `prereq -> course`. Finishing all courses is possible iff the graph is a DAG (has no directed cycle).",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "Using Kahn's BFS (topological sort): a course can be taken as soon as its `indegree` drops to `0`.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "Build adjacency list and `indegree` array. Enqueue all nodes with `indegree == 0`. Pop each node, increment `completed`, decrement neighbor indegrees, and enqueue neighbors hitting `0`. Return `completed == numCourses`.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        // Write your solution here
        return false;
    }
}`,
      typescript: `export function canFinish(numCourses: number, prerequisites: number[][]): boolean {
  // Write your solution here
  return false;
}`,
      python: `def can_finish(num_courses: int, prerequisites: list[list[int]]) -> bool:
    # Write your solution here
    return False`,
    },
    testCases: [
      { id: "t1", label: "Valid chain", args: [2, [[1, 0]]], expected: true },
      { id: "t2", label: "Direct cycle", args: [2, [[1, 0], [0, 1]]], expected: false },
      { id: "t3", label: "No prereqs", args: [4, []], expected: true },
      { id: "t4", label: "Diamond DAG", args: [4, [[1, 0], [2, 0], [3, 1], [3, 2]]], expected: true, isHidden: true },
      { id: "t5", label: "3-node cycle", args: [3, [[0, 1], [1, 2], [2, 0]]], expected: false, isHidden: true },
    ],
    driverMeta: {
      functionName: "canFinish",
      pythonFunctionName: "can_finish",
      params: [
        { name: "numCourses", type: "int" },
        { name: "prerequisites", type: "int[][]" },
      ],
      returnType: "boolean",
    },
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V + E)",
    approachSummary: "Kahn's BFS topological sort verifying all `numCourses` nodes can be visited.",
  },

  // ==================== 9. DYNAMIC PROGRAMMING ====================
  {
    slug: "climbing-stairs",
    patternSlug: "dynamic-programming",
    leetcodeNumber: 70,
    leetcodeUrl: "https://leetcode.com/problems/climbing-stairs/",
    title: "Climbing Stairs",
    difficulty: "Easy",
    orderInPattern: 1,
    twinProblemSlug: "house-robber",
    statementMd: `You are climbing a staircase with \`n\` steps. Each move you can climb either \`1\` step or \`2\` steps.

Return the total number of distinct ways to reach the top (step \`n\`).`,
    constraints: [
      "1 <= n <= 45",
    ],
    examples: [
      { input: "n = 2", output: "2", explanation: "1+1 or 2." },
      { input: "n = 3", output: "3", explanation: "1+1+1, 1+2, or 2+1." },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "To land on step `i`, what are the only two steps you could have jumped from?",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "`dp[i] = dp[i - 1] + dp[i - 2]`, with base cases `dp[1] = 1`, `dp[2] = 2`. You only need the last two values, so space can be O(1).",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "If `n <= 2` return `n`. Keep `prev2 = 1`, `prev1 = 2`. For `i` from 3 to `n`, compute `curr = prev1 + prev2`, shift `prev2 = prev1`, `prev1 = curr`. Return `prev1`.",
      },
    ],
    starterCode: {
      java: `class Solution {
    public int climbStairs(int n) {
        // Write your solution here
        return 0;
    }
}`,
      typescript: `export function climbStairs(n: number): number {
  // Write your solution here
  return 0;
}`,
      python: `def climb_stairs(n: int) -> int:
    # Write your solution here
    return 0`,
    },
    testCases: [
      { id: "t1", label: "n = 2", args: [2], expected: 2 },
      { id: "t2", label: "n = 3", args: [3], expected: 3 },
      { id: "t3", label: "n = 5", args: [5], expected: 8 },
      { id: "t4", label: "n = 1", args: [1], expected: 1, isHidden: true },
      { id: "t5", label: "n = 20", args: [20], expected: 10946, isHidden: true },
    ],
    driverMeta: {
      functionName: "climbStairs",
      pythonFunctionName: "climb_stairs",
      params: [{ name: "n", type: "int" }],
      returnType: "int",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    approachSummary: "Bottom-up 1D DP recurrence `dp[i] = dp[i-1] + dp[i-2]` compressed to two variables.",
  },
  {
    slug: "house-robber",
    patternSlug: "dynamic-programming",
    leetcodeNumber: 198,
    leetcodeUrl: "https://leetcode.com/problems/house-robber/",
    title: "House Robber",
    difficulty: "Medium",
    orderInPattern: 2,
    twinProblemSlug: "coin-change",
    statementMd: `You are given an integer array \`nums\` where \`nums[i]\` is the cash stored in house \`i\` along a street. Adjacent houses have linked security alarms, so you **cannot** rob two adjacent houses.

Return the maximum total cash you can collect.`,
    constraints: [
      "1 <= nums.length <= 100",
      "0 <= nums[i] <= 400",
    ],
    examples: [
      { input: "nums = [1, 2, 3, 1]", output: "4", explanation: "Rob house 0 (1) and house 2 (3)." },
      { input: "nums = [2, 7, 9, 3, 1]", output: "12", explanation: "2 + 9 + 1 = 12." },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "At house `i`, you have a binary choice: **skip** house `i` or **rob** house `i`.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "Let `dp[i]` be the max loot from houses `0..i`. Then `dp[i] = max(dp[i - 1], dp[i - 2] + nums[i])`.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "Track `prev2 = 0` and `prev1 = 0`. For each `cash` in `nums`, compute `curr = max(prev1, prev2 + cash)`, then shift `prev2 = prev1`, `prev1 = curr`. Return `prev1`.",
      },
    ],
    starterCode: {
      java: `class Solution {
    public int rob(int[] nums) {
        // Write your solution here
        return 0;
    }
}`,
      typescript: `export function rob(nums: number[]): number {
  // Write your solution here
  return 0;
}`,
      python: `def rob(nums: list[int]) -> int:
    # Write your solution here
    return 0`,
    },
    testCases: [
      { id: "t1", label: "Skip adjacent", args: [[1, 2, 3, 1]], expected: 4 },
      { id: "t2", label: "Alternating best", args: [[2, 7, 9, 3, 1]], expected: 12 },
      { id: "t3", label: "Single house", args: [[5]], expected: 5 },
      { id: "t4", label: "Skip two in a row", args: [[2, 1, 1, 2]], expected: 4, isHidden: true },
    ],
    driverMeta: {
      functionName: "rob",
      pythonFunctionName: "rob",
      params: [{ name: "nums", type: "int[]" }],
      returnType: "int",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    approachSummary: "Pick-or-skip 1D DP `max(prev1, prev2 + nums[i])` in constant space.",
  },
  {
    slug: "coin-change",
    patternSlug: "dynamic-programming",
    leetcodeNumber: 322,
    leetcodeUrl: "https://leetcode.com/problems/coin-change/",
    title: "Coin Change",
    difficulty: "Medium",
    orderInPattern: 3,
    twinProblemSlug: "house-robber",
    statementMd: `You are given an array of coin denominations \`coins\` and a target integer \`amount\`. You have an unlimited supply of each coin denomination.

Return the **fewest number of coins** needed to sum to \`amount\`, or \`-1\` if that amount cannot be formed.`,
    constraints: [
      "1 <= coins.length <= 12",
      "1 <= coins[i] <= 2^31 - 1",
      "0 <= amount <= 10^4",
    ],
    examples: [
      { input: "coins = [1, 2, 5], amount = 11", output: "3", explanation: "5 + 5 + 1 = 11." },
      { input: "coins = [2], amount = 3", output: "-1" },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Greedy (always picking the largest coin) fails on cases like `coins = [1, 3, 4], amount = 6` (greedy gives 4+1+1 = 3, optimal is 3+3 = 2). Use DP!",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "Define `dp[x]` as the minimum coins needed to make exact amount `x`. Initialize `dp[0] = 0` and all other entries to `amount + 1` (infinity).",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "For `x` from `1` to `amount`, for each `c` in `coins`: if `c <= x`, `dp[x] = min(dp[x], dp[x - c] + 1)`. Return `dp[amount] > amount ? -1 : dp[amount]`.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class Solution {
    public int coinChange(int[] coins, int amount) {
        // Write your solution here
        return -1;
    }
}`,
      typescript: `export function coinChange(coins: number[], amount: number): number {
  // Write your solution here
  return -1;
}`,
      python: `def coin_change(coins: list[int], amount: int) -> int:
    # Write your solution here
    return -1`,
    },
    testCases: [
      { id: "t1", label: "Standard coins", args: [[1, 2, 5], 11], expected: 3 },
      { id: "t2", label: "Impossible", args: [[2], 3], expected: -1 },
      { id: "t3", label: "Zero amount", args: [[1], 0], expected: 0 },
      { id: "t4", label: "Greedy trap", args: [[1, 3, 4], 6], expected: 2, isHidden: true },
    ],
    driverMeta: {
      functionName: "coinChange",
      pythonFunctionName: "coin_change",
      params: [
        { name: "coins", type: "int[]" },
        { name: "amount", type: "int" },
      ],
      returnType: "int",
    },
    timeComplexity: "O(amount * coins.length)",
    spaceComplexity: "O(amount)",
    approachSummary: "Unbounded knapsack DP computing minimum coins for every sub-amount `0..amount`.",
  },

  // ==================== 10. INTERVALS & GREEDY ====================
  {
    slug: "maximum-subarray",
    patternSlug: "intervals-greedy",
    leetcodeNumber: 53,
    leetcodeUrl: "https://leetcode.com/problems/maximum-subarray/",
    title: "Maximum Subarray",
    difficulty: "Medium",
    orderInPattern: 1,
    twinProblemSlug: "merge-intervals",
    statementMd: `Given an integer array \`nums\` (which may contain negative numbers), find the contiguous non-empty subarray with the **largest sum** and return that sum.`,
    constraints: [
      "1 <= nums.length <= 10^5",
      "-10^4 <= nums[i] <= 10^4",
    ],
    examples: [
      { input: "nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]", output: "6", explanation: "Subarray [4, -1, 2, 1] has sum 6." },
      { input: "nums = [5, 4, -1, 7, 8]", output: "23" },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "If the running sum before index `i` is negative, does keeping that prefix help or hurt a subarray starting at `i`?",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "Kadane's invariant: `currSum` is the maximum subarray sum that MUST end at index `i`: `currSum = max(nums[i], currSum + nums[i])`.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "Initialize `curr = nums[0]`, `best = nums[0]`. For `i = 1..n-1`: `curr = max(nums[i], curr + nums[i])`, `best = max(best, curr)`. Return `best`.",
      },
    ],
    starterCode: {
      java: `class Solution {
    public int maxSubArray(int[] nums) {
        // Write your solution here
        return 0;
    }
}`,
      typescript: `export function maxSubArray(nums: number[]): number {
  // Write your solution here
  return 0;
}`,
      python: `def max_sub_array(nums: list[int]) -> int:
    # Write your solution here
    return 0`,
    },
    testCases: [
      { id: "t1", label: "Classic Kadane", args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { id: "t2", label: "Mostly positive", args: [[5, 4, -1, 7, 8]], expected: 23 },
      { id: "t3", label: "All negative", args: [[-5, -2, -8, -1]], expected: -1, isHidden: true },
      { id: "t4", label: "Single element", args: [[1]], expected: 1, isHidden: true },
    ],
    driverMeta: {
      functionName: "maxSubArray",
      pythonFunctionName: "max_sub_array",
      params: [{ name: "nums", type: "int[]" }],
      returnType: "int",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    approachSummary: "Kadane's algorithm resetting any negative running prefix.",
  },
  {
    slug: "merge-intervals",
    patternSlug: "intervals-greedy",
    leetcodeNumber: 56,
    leetcodeUrl: "https://leetcode.com/problems/merge-intervals/",
    title: "Merge Intervals",
    difficulty: "Medium",
    orderInPattern: 2,
    twinProblemSlug: "maximum-subarray",
    statementMd: `Given an array of intervals where \`intervals[i] = [start_i, end_i]\`, merge all overlapping intervals and return an array of non-overlapping intervals covering the exact same ranges, sorted by start time.`,
    constraints: [
      "1 <= intervals.length <= 10^4",
      "intervals[i].length == 2",
      "0 <= start_i <= end_i <= 10^4",
    ],
    examples: [
      { input: "intervals = [[1, 3], [2, 6], [8, 10], [15, 18]]", output: "[[1, 6], [8, 10], [15, 18]]" },
      { input: "intervals = [[1, 4], [4, 5]]", output: "[[1, 5]]" },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "If intervals are sorted by `start`, any interval that overlaps with an earlier one MUST overlap with the most recently merged interval.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "After sorting by `start`, two consecutive intervals overlap iff `current[0] <= lastMerged[1]`.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "Sort `intervals` by `a[0] - b[0]`. Iterate through each interval: if `merged` is empty or `last[1] < curr[0]`, append `curr`; else set `last[1] = max(last[1], curr[1])`.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class Solution {
    public int[][] merge(int[][] intervals) {
        // Write your solution here
        return new int[][]{};
    }
}`,
      typescript: `export function merge(intervals: number[][]): number[][] {
  // Write your solution here
  return [];
}`,
      python: `def merge(intervals: list[list[int]]) -> list[list[int]]:
    # Write your solution here
    return []`,
    },
    testCases: [
      {
        id: "t1",
        label: "Overlapping & separate",
        args: [[[1, 3], [2, 6], [8, 10], [15, 18]]],
        expected: [[1, 6], [8, 10], [15, 18]],
      },
      { id: "t2", label: "Touching endpoints", args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { id: "t3", label: "Unsorted + nested", args: [[[1, 10], [2, 3], [4, 5]]], expected: [[1, 10]], isHidden: true },
      { id: "t4", label: "Single interval", args: [[[5, 7]]], expected: [[5, 7]], isHidden: true },
    ],
    driverMeta: {
      functionName: "merge",
      pythonFunctionName: "merge",
      params: [{ name: "intervals", type: "int[][]" }],
      returnType: "int[][]",
    },
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    approachSummary: "Sort by start boundary and greedily extend the last merged interval's end.",
  },
];
