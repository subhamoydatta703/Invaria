import type { ClarificationMap } from "./types";

export const CLARIFICATIONS_PART_3: ClarificationMap = {
  "reverse-linked-list": {
    statement:
      "Given the `head` of a singly linked list, reverse the direction of all `next` pointers so the last node becomes the new head, and return the new `head`.\n\n- If the list is empty (`null`), return `null`.\n- Aim for an in-place `O(n)` time, `O(1)` extra space solution.",
    examples: [
      {
        input: "head = [1, 2, 3, 4, 5]",
        output: "[5, 4, 3, 2, 1]",
        explanation:
          "Reversing the chain `1 -> 2 -> 3 -> 4 -> 5` produces `5 -> 4 -> 3 -> 2 -> 1`.",
      },
      {
        input: "head = []",
        output: "[]",
        explanation: "An empty linked list stays empty after reversal.",
      },
    ],
  },
  "middle-of-the-linked-list": {
    statement:
      "Given the `head` of a non-empty singly linked list, return the **middle node** of the list.\n\n- If the list has an **even** number of nodes (so there are two middle nodes), return the **second** middle node.",
    examples: [
      {
        input: "head = [1, 2, 3, 4, 5]",
        output: "[3, 4, 5]",
        explanation:
          "With `5` nodes, the exact middle node is `3`, so returning that node yields the sublist `[3, 4, 5]`.",
      },
      {
        input: "head = [1, 2, 3, 4, 5, 6]",
        output: "[4, 5, 6]",
        explanation:
          "With `6` nodes, the two middle nodes are `3` and `4`; we return the **second** middle node (`4`), giving `[4, 5, 6]`.",
      },
    ],
  },
  "merge-two-sorted-lists": {
    statement:
      "You are given the heads of two sorted singly linked lists `list1` and `list2` (both in non-decreasing order).\n\nMerge the two lists into **one sorted linked list** by splicing together the nodes of the two input lists, and return the head of the merged list.",
    examples: [
      {
        input: "list1 = [1, 2, 4], list2 = [1, 3, 4]",
        output: "[1, 1, 2, 3, 4, 4]",
        explanation:
          "Picking the smaller head at each step merges `[1, 2, 4]` and `[1, 3, 4]` into `[1, 1, 2, 3, 4, 4]`.",
      },
      {
        input: "list1 = [], list2 = []",
        output: "[]",
        explanation: "Merging two empty lists returns an empty list (`null`).",
      },
    ],
  },
  "remove-duplicates-from-sorted-list": {
    statement:
      "Given the `head` of a **sorted** singly linked list, delete all duplicate nodes so that each distinct value appears **only once**, and return the head of the resulting sorted list.\n\n- Because the list is sorted, any duplicate values are guaranteed to be adjacent.",
    examples: [
      {
        input: "head = [1, 1, 2]",
        output: "[1, 2]",
        explanation: "The duplicate `1` is skipped, leaving `1 -> 2`.",
      },
      {
        input: "head = [1, 1, 2, 3, 3]",
        output: "[1, 2, 3]",
        explanation:
          "Removing the extra `1` and extra `3` leaves `1 -> 2 -> 3`.",
      },
    ],
  },
  "linked-list-cycle": {
    statement:
      "Given the `head` of a singly linked list, determine whether the linked list contains a **cycle** — meaning some node's `next` pointer loops back to an earlier node in the list.\n\n- Return `true` if a cycle exists, or `false` if the list terminates cleanly at `null`.\n- Note: `pos` in the examples is only used internally by the test harness to describe which 0-based index the tail connects to (`-1` means no cycle); it is **not** passed as a function parameter.",
    examples: [
      {
        input: "head = [3, 2, 0, -4], pos = 1",
        output: "true",
        explanation:
          "The tail node `-4` points back to node `2` (index `1`), forming an infinite loop.",
      },
      {
        input: "head = [1, 2], pos = -1",
        output: "false",
        explanation:
          "`pos = -1` means node `2` points to `null`, so there is no cycle.",
      },
    ],
  },
  "palindrome-linked-list": {
    statement:
      "Given the `head` of a singly linked list, return `true` if the sequence of node values reads the same forward and backward (a **palindrome**), or `false` otherwise.\n\n- Aim for `O(n)` time and `O(1)` extra space.",
    examples: [
      {
        input: "head = [1, 2, 2, 1]",
        output: "true",
        explanation:
          "The values `[1, 2, 2, 1]` read identically left-to-right and right-to-left.",
      },
      {
        input: "head = [1, 2]",
        output: "false",
        explanation: "Forward is `[1, 2]` while backward is `[2, 1]`, which do not match.",
      },
    ],
  },
  "remove-nth-node-from-end": {
    statement:
      "Given the `head` of a singly linked list and a 1-based integer `n`, remove the **`n`-th node from the end** of the list and return the updated head.\n\n- `n = 1` removes the very last node; `n = length` removes the original head node.\n- Aim to solve this in a single pass.",
    examples: [
      {
        input: "head = [1, 2, 3, 4, 5], n = 2",
        output: "[1, 2, 3, 5]",
        explanation:
          "Counting from the end: `5` is 1st, `4` is 2nd. Removing `4` leaves `[1, 2, 3, 5]`.",
      },
      {
        input: "head = [1], n = 1",
        output: "[]",
        explanation:
          "Removing the 1st node from the end deletes the only node `1`, leaving an empty list `[]`.",
      },
    ],
  },
  "add-two-numbers": {
    statement:
      "You are given two non-empty singly linked lists `l1` and `l2` representing two non-negative integers. Each node holds a single digit (`0–9`), stored in **reverse order** (the ones digit is at the `head`).\n\nAdd the two numbers and return their sum as a new linked list, also in **reverse digit order**.\n\n- Remember to propagate a carry when two digits sum to `>= 10`, including a final carry node if needed.",
    examples: [
      {
        input: "l1 = [2, 4, 3], l2 = [5, 6, 4]",
        output: "[7, 0, 8]",
        explanation:
          "`l1` represents `342` and `l2` represents `465`. `342 + 465 = 807`, stored in reverse digit order as `[7, 0, 8]`.",
      },
      {
        input: "l1 = [9, 9], l2 = [1]",
        output: "[0, 0, 1]",
        explanation:
          "`99 + 1 = 100`. Reversing the digits produces `[0, 0, 1]` with a carry creating a new tail node.",
      },
    ],
  },
  "reorder-list": {
    statement:
      "You are given the `head` of a singly linked list `L0 -> L1 -> ... -> Ln-1 -> Ln`.\n\nReorder the nodes **in-place** into alternating front/back order: `L0 -> Ln -> L1 -> Ln-1 -> L2 -> Ln-2 -> ...`, and return the head.\n\n- Rewire node pointers rather than simply copying values into a new list.",
    examples: [
      {
        input: "head = [1, 2, 3, 4]",
        output: "[1, 4, 2, 3]",
        explanation:
          "Interleaving the first half `[1, 2]` with the reversed second half `[4, 3]` yields `1 -> 4 -> 2 -> 3`.",
      },
      {
        input: "head = [1, 2, 3, 4, 5]",
        output: "[1, 5, 2, 4, 3]",
        explanation:
          "Interleaving `[1, 2, 3]` and reversed `[5, 4]` produces `1 -> 5 -> 2 -> 4 -> 3`.",
      },
    ],
  },
  "find-the-duplicate-number": {
    statement:
      "Given an array `nums` of `n + 1` integers where every integer lies in the range `[1, n]` inclusive, **exactly one number is repeated** (it may appear 2 or more times).\n\nReturn that repeated number.\n\n- You must **not modify** the array `nums` and must use only **`O(1)` extra space**.",
    examples: [
      {
        input: "nums = [1, 3, 4, 2, 2]",
        output: "2",
        explanation: "Every integer is in `[1, 4]`, and `2` is the repeated value.",
      },
      {
        input: "nums = [3, 1, 3, 4, 2]",
        output: "3",
        explanation: "`3` appears twice (at indices `0` and `2`), while `1, 2, 4` appear once.",
      },
    ],
  },
  "maximum-depth-of-binary-tree": {
    statement:
      "Given the `root` of a binary tree, return its **maximum depth** — the number of **nodes** along the longest path from the `root` down to the farthest leaf node.\n\n- An empty tree (`root == null`) has depth `0`; a single root node has depth `1`.\n- Trees in examples are shown in standard level-order array notation where `null` represents a missing child.",
    examples: [
      {
        input: "root = [3, 9, 20, null, null, 15, 7]",
        output: "3",
        explanation:
          "The longest root-to-leaf paths are `3 -> 20 -> 15` and `3 -> 20 -> 7`, each containing `3` nodes.",
      },
      {
        input: "root = [1, null, 2]",
        output: "2",
        explanation: "Path `1 -> 2` has `2` nodes.",
      },
    ],
  },
  "invert-binary-tree": {
    statement:
      "Given the `root` of a binary tree, **invert (mirror) the tree horizontally** by swapping the `left` and `right` children of every node, and return the `root`.",
    examples: [
      {
        input: "root = [4, 2, 7, 1, 3, 6, 9]",
        output: "[4, 7, 2, 9, 6, 3, 1]",
        explanation:
          "Level 1 flips `[2, 7]` to `[7, 2]`; level 2 flips `[1, 3, 6, 9]` to `[9, 6, 3, 1]`.",
      },
      {
        input: "root = [2, 1, 3]",
        output: "[2, 3, 1]",
        explanation: "Swapping the left child `1` and right child `3` yields `[2, 3, 1]`.",
      },
    ],
  },
  "same-tree": {
    statement:
      "Given the roots of two binary trees `p` and `q`, return `true` if they are **identical** (same structure AND same node values at every position), or `false` otherwise.",
    examples: [
      {
        input: "p = [1, 2, 3], q = [1, 2, 3]",
        output: "true",
        explanation:
          "Both trees have root `1`, left child `2`, and right child `3`.",
      },
      {
        input: "p = [1, 2], q = [1, null, 2]",
        output: "false",
        explanation:
          "In `p`, `2` is a **left** child of `1`; in `q`, `2` is a **right** child of `1` — different structure.",
      },
    ],
  },
  "symmetric-tree": {
    statement:
      "Given the `root` of a binary tree, return `true` if the tree is **symmetric around its center** (its left subtree is a mirror reflection of its right subtree), or `false` otherwise.",
    examples: [
      {
        input: "root = [1, 2, 2, 3, 4, 4, 3]",
        output: "true",
        explanation:
          "Left subtree `[2, 3, 4]` mirrors right subtree `[2, 4, 3]` (outer children `3 == 3`, inner children `4 == 4`).",
      },
      {
        input: "root = [1, 2, 2, null, 3, null, 3]",
        output: "false",
        explanation:
          "Both `3`s are right children instead of mirroring each other (one should be left and one right).",
      },
    ],
  },
  "path-sum": {
    statement:
      "Given the `root` of a binary tree and an integer `targetSum`, return `true` if the tree has at least one **root-to-leaf path** whose node values add up to `targetSum`.\n\n- A **leaf** is a node with **no left child and no right child**.\n- An empty tree (`root == null`) always returns `false`, even if `targetSum == 0`.",
    examples: [
      {
        input: "root = [5,4,8,11,null,13,4,7,2,null,null,null,1], targetSum = 22",
        output: "true",
        explanation:
          "The root-to-leaf path `5 -> 4 -> 11 -> 2` sums to `5 + 4 + 11 + 2 = 22`.",
      },
      {
        input: "root = [1, 2, 3], targetSum = 5",
        output: "false",
        explanation:
          "The only root-to-leaf paths are `1 -> 2` (sum `3`) and `1 -> 3` (sum `4`); neither equals `5`.",
      },
    ],
  },
  "diameter-of-binary-tree": {
    statement:
      "Given the `root` of a binary tree, return the **diameter** of the tree — the length (measured in **number of edges**) of the longest path between **any two nodes** in the tree.\n\n- Note: the longest path does **not** have to pass through the root node.",
    examples: [
      {
        input: "root = [1, 2, 3, 4, 5]",
        output: "3",
        explanation:
          "The longest path is `4 -> 2 -> 1 -> 3` (or `5 -> 2 -> 1 -> 3`), which spans `3` edges.",
      },
      {
        input: "root = [1, 2]",
        output: "1",
        explanation: "There is a single edge between `1` and `2`, so the diameter is `1`.",
      },
    ],
  },
  "balanced-binary-tree": {
    statement:
      "Given a binary tree `root`, determine if it is **height-balanced**.\n\n- A binary tree is height-balanced if for **every single node**, the heights of its left and right subtrees differ by **at most `1`** (`|height(left) - height(right)| <= 1`).",
    examples: [
      {
        input: "root = [3, 9, 20, null, null, 15, 7]",
        output: "true",
        explanation:
          "At root `3`, left height is `1` and right height is `2` (`|1 - 2| = 1 <= 1`), and every subtree below is also balanced.",
      },
      {
        input: "root = [1, 2, 2, 3, 3, null, null, 4, 4]",
        output: "false",
        explanation:
          "At root `1`, left subtree has height `3` while right subtree has height `1` (`|3 - 1| = 2 > 1`).",
      },
    ],
  },
  "binary-tree-level-order": {
    statement:
      "Given the `root` of a binary tree, return its **level-order traversal** — a list of lists where each inner list holds the node values at one depth level, ordered **top to bottom** and **left to right**.\n\n- If `root` is `null`, return an empty list `[]`.",
    examples: [
      {
        input: "root = [3, 9, 20, null, null, 15, 7]",
        output: "[[3], [9, 20], [15, 7]]",
        explanation:
          "Level 0 has `[3]`, level 1 has `[9, 20]`, and level 2 has `[15, 7]`.",
      },
      {
        input: "root = [1]",
        output: "[[1]]",
        explanation: "A single-node tree has one level containing `[1]`.",
      },
    ],
  },
  "binary-tree-right-side-view": {
    statement:
      "Imagine standing on the **right side** of a binary tree looking left. Return the values of the nodes visible at each depth level, ordered from **top to bottom**.\n\n- At every depth level, the visible node is simply the **rightmost node** present on that level (even if it sits inside the left subtree).",
    examples: [
      {
        input: "root = [1, 2, 3, null, 5, null, 4]",
        output: "[1, 3, 4]",
        explanation:
          "Levels are `[1]`, `[2, 3]`, and `[5, 4]`. Taking the rightmost value at each level gives `[1, 3, 4]`.",
      },
      {
        input: "root = [1, null, 3]",
        output: "[1, 3]",
        explanation: "Level 0 shows `1` and level 1 shows `3`.",
      },
    ],
  },
  "count-good-nodes-in-binary-tree": {
    statement:
      "Given a binary tree `root`, a node `X` is called **good** if **no node on the path from `root` to `X`** has a value **strictly greater** than `X.val` (equal values are allowed).\n\nReturn the total number of good nodes in the tree.\n\n- Note: the `root` itself is always a good node.",
    examples: [
      {
        input: "root = [3, 1, 4, 3, null, 1, 5]",
        output: "4",
        explanation:
          "Good nodes are: root `3`, left-left `3` (path `3->1->3`, max is `3`), right `4` (`3->4`), and right-right `5` (`3->4->5`). The two `1`s are blocked by `3` and `4` → `4` good nodes.",
      },
      {
        input: "root = [3, 3, null, 4, 2]",
        output: "3",
        explanation:
          "Root `3`, child `3` (`3 >= 3`), and `4` (`4 >= 3`) are good; `2` is not good because ancestor `3 > 2`.",
      },
    ],
  },
  "validate-binary-search-tree": {
    statement:
      "Given the `root` of a binary tree, return `true` if it is a valid **Binary Search Tree (BST)**, or `false` otherwise.\n\nA valid BST satisfies **globally** for every node:\n- Every node in its **entire left subtree** has a value **strictly less** than the node's value.\n- Every node in its **entire right subtree** has a value **strictly greater** than the node's value.\n- Checking only immediate children is **not** enough — deep descendants must also respect ancestor bounds!",
    examples: [
      {
        input: "root = [2, 1, 3]",
        output: "true",
        explanation: "`1 < 2 < 3`, satisfying the BST ordering rule everywhere.",
      },
      {
        input: "root = [5, 1, 4, null, null, 3, 6]",
        output: "false",
        explanation:
          "Node `4` (and its child `3`) sits in the **right** subtree of root `5`, but `4 < 5`, violating the BST invariant.",
      },
    ],
  },
  "kth-smallest-element-in-a-bst": {
    statement:
      "Given the `root` of a valid Binary Search Tree and a **1-based** integer `k`, return the **`k`-th smallest** node value in the tree.\n\n- `k = 1` means the smallest element in the BST, `k = 2` means the second smallest, and so on.",
    examples: [
      {
        input: "root = [3, 1, 4, null, 2], k = 1",
        output: "1",
        explanation:
          "The sorted values in the BST are `[1, 2, 3, 4]`. The 1st smallest value is `1`.",
      },
      {
        input: "root = [5, 3, 6, 2, 4, null, null, 1], k = 3",
        output: "3",
        explanation:
          "In-order traversal yields `[1, 2, 3, 4, 5, 6]`. The 3rd smallest element is `3`.",
      },
    ],
  },
  "find-if-path-exists-in-graph": {
    statement:
      "You are given an **undirected** graph with `n` vertices labeled `0` to `n - 1` and a list of bidirectional `edges`, where `edges[i] = [u, v]` connects vertex `u` and vertex `v`.\n\nReturn `true` if there is a valid path from `source` to `destination`, or `false` otherwise.\n\n- If `source == destination`, a trivial 0-edge path exists (`true`).",
    examples: [
      {
        input: "n = 3, edges = [[0,1],[1,2],[2,0]], source = 0, destination = 2",
        output: "true",
        explanation:
          "Vertex `0` connects directly to `2` via edge `[2, 0]` (and also via `0 -> 1 -> 2`).",
      },
      {
        input: "n = 6, edges = [[0,1],[0,2],[3,5],[5,4],[4,3]], source = 0, destination = 5",
        output: "false",
        explanation:
          "Vertices `{0, 1, 2}` and `{3, 4, 5}` form two disconnected components, so no path exists from `0` to `5`.",
      },
    ],
  },
  "flood-fill": {
    statement:
      "An image is represented by an `m x n` integer grid `image`, where `image[r][c]` is the pixel's color. You are given a starting pixel `(sr, sc)` and a new `color`.\n\nChange the color of `(sr, sc)` and every pixel **4-directionally connected** (up, down, left, right) to it that has the **same original color** as `image[sr][sc]` to `color`, and return the modified image.\n\n- Watch out for the edge case where `image[sr][sc]` is **already** equal to `color` (nothing should change, and avoid infinite recursion!).",
    examples: [
      {
        input: "image = [[1,1,1],[1,1,0],[1,0,1]], sr = 1, sc = 1, color = 2",
        output: "[[2,2,2],[2,2,0],[2,0,1]]",
        explanation:
          "All `1`s 4-directionally connected to `(1, 1)` turn into `2`. The bottom-right `1` at `(2, 2)` is only diagonally adjacent, so it stays `1`.",
      },
      {
        input: "image = [[0,0,0],[0,0,0]], sr = 0, sc = 0, color = 0",
        output: "[[0,0,0],[0,0,0]]",
        explanation:
          "Starting pixel already has color `0`, so no pixels change.",
      },
    ],
  },
  "find-the-town-judge": {
    statement:
      "In a town of `n` people labeled `1` to `n`, one person may be the **town judge**. You are given an array `trust` where `trust[i] = [a, b]` means person `a` trusts person `b` (directed).\n\nThe town judge must satisfy **both** conditions:\n- The town judge trusts **nobody** (`out-degree == 0`).\n- **Everybody else** (`n - 1` people) trusts the town judge (`in-degree == n - 1`).\n\nReturn the judge's label if one exists, otherwise return `-1`.",
    examples: [
      {
        input: "n = 3, trust = [[1,3],[2,3]]",
        output: "3",
        explanation:
          "Both `1` and `2` trust `3` (`in-degree = 2 = n - 1`), and `3` trusts nobody (`out-degree = 0`).",
      },
      {
        input: "n = 3, trust = [[1,3],[2,3],[3,1]]",
        output: "-1",
        explanation:
          "Person `3` trusts person `1`, violating the rule that the judge trusts nobody → `-1`.",
      },
    ],
  },
  "island-perimeter": {
    statement:
      "You are given a binary `grid` where `1` represents land and `0` represents water. The grid contains **exactly one island** (4-directionally connected land cells) with no internal lakes.\n\nEach land cell is a `1 x 1` square. Return the **total perimeter** (number of exposed outer edges bordering water or the grid boundary).",
    examples: [
      {
        input: "grid = [[0,1,0,0],[1,1,1,0],[0,1,0,0],[1,1,0,0]]",
        output: "16",
        explanation:
          "There are `7` land cells (`7 * 4 = 28` sides) sharing `6` internal touching edges (`6 * 2 = 12` hidden sides) → `28 - 12 = 16`.",
      },
      {
        input: "grid = [[1]]",
        output: "4",
        explanation: "A single isolated `1 x 1` land cell has all `4` sides exposed.",
      },
    ],
  },
  "number-of-islands": {
    statement:
      "Given an `m x n` 2D grid of characters `'1'` (land) and `'0'` (water), count and return the **number of distinct islands**.\n\n- An island is formed by connecting adjacent land cells **horizontally or vertically** (4-directionally — diagonal cells do **not** connect).",
    examples: [
      {
        input: 'grid = [["1","1","0","0"],["1","1","0","0"],["0","0","1","0"],["0","0","0","1"]]',
        output: "3",
        explanation:
          "Top-left `2x2` block is island 1; `(2, 2)` is island 2; `(3, 3)` is island 3 (diagonal touches do not merge islands).",
      },
      {
        input: 'grid = [["1","1","1"],["0","1","0"],["1","1","1"]]',
        output: "1",
        explanation:
          "The center cell `(1, 1)` bridges the top row and bottom row vertically, connecting all land into `1` single island.",
      },
    ],
  },
  "max-area-of-island": {
    statement:
      "Given an `m x n` binary `grid` where `1` is land and `0` is water, an **island** is a maximal 4-directionally connected group of `1`s, and its **area** is the number of `1` cells it contains.\n\nReturn the **maximum area** of any island in `grid`, or `0` if there is no land.",
    examples: [
      {
        input: "grid = [[0,0,1,0],[0,1,1,0],[0,0,0,1]]",
        output: "3",
        explanation:
          "One island spans `(0,2), (1,1), (1,2)` with area `3`; the second island at `(2,3)` has area `1`. Maximum is `3`.",
      },
      {
        input: "grid = [[0,0],[0,0]]",
        output: "0",
        explanation: "There are no `1` cells in the grid, so the max area is `0`.",
      },
    ],
  },
  "number-of-provinces": {
    statement:
      "There are `n` cities (`0..n-1`) described by an `n x n` symmetric matrix `isConnected`, where `isConnected[i][j] == 1` means city `i` and city `j` have a direct road.\n\nA **province** is a group of directly or indirectly connected cities (a connected component). Return the total number of **provinces**.",
    examples: [
      {
        input: "isConnected = [[1,1,0],[1,1,0],[0,0,1]]",
        output: "2",
        explanation:
          "Cities `0` and `1` are connected (province 1), while city `2` is isolated (province 2) → `2` provinces.",
      },
      {
        input: "isConnected = [[1,0,0],[0,1,0],[0,0,1]]",
        output: "3",
        explanation:
          "No two distinct cities share a road, so each of the `3` cities is its own province.",
      },
    ],
  },
  "rotting-oranges": {
    statement:
      "You are given an `m x n` grid where each cell has one of three values: `0` (empty), `1` (fresh orange), or `2` (rotten orange).\n\n- Every minute, **every** fresh orange 4-directionally adjacent to a rotten orange becomes rotten simultaneously.\n- Return the **minimum number of minutes** until no fresh orange remains, or `-1` if at least one fresh orange can never be reached.\n- If there are already no fresh oranges at minute `0`, return `0`.",
    examples: [
      {
        input: "grid = [[2,1,1],[1,1,0],[0,1,1]]",
        output: "4",
        explanation:
          "Rot spreads wave-by-wave from `(0,0)`: minute 1 rots `(0,1),(1,0)`; minute 2 rots `(0,2),(1,1)`; minute 3 rots `(2,1)`; minute 4 rots `(2,2)` → `4` minutes.",
      },
      {
        input: "grid = [[2,1,1],[0,1,1],[1,0,1]]",
        output: "-1",
        explanation:
          "The fresh orange at bottom-left `(2,0)` is surrounded by `0`s and can never become rotten → `-1`.",
      },
    ],
  },
  "course-schedule": {
    statement:
      "There are `numCourses` courses labeled `0` to `numCourses - 1`. You are given `prerequisites` where `prerequisites[i] = [course, prereq]` means you **must take `prereq` before taking `course`**.\n\nReturn `true` if it is possible to finish all courses, or `false` if a circular prerequisite dependency makes it impossible.",
    examples: [
      {
        input: "numCourses = 2, prerequisites = [[1, 0]]",
        output: "true",
        explanation: "Take course `0` first, then course `1` — all courses finish cleanly.",
      },
      {
        input: "numCourses = 2, prerequisites = [[1, 0], [0, 1]]",
        output: "false",
        explanation:
          "Course `1` requires `0` and course `0` requires `1` — a cycle makes finishing impossible.",
      },
    ],
  },
  "course-schedule-ii": {
    statement:
      "There are `numCourses` courses labeled `0` to `numCourses - 1`, and `prerequisites` where `[course, prereq]` means `prereq` must be completed **before** `course`.\n\nReturn an array representing a **valid order** to complete all courses.\n\n- When multiple courses are simultaneously available (all prerequisites met), pick the **smaller course ID first** so the output is deterministic.\n- If a cycle makes completing all courses impossible, return `[]`.",
    examples: [
      {
        input: "numCourses = 2, prerequisites = [[1, 0]]",
        output: "[0, 1]",
        explanation: "Course `0` has no prerequisites, then unlocks course `1` → `[0, 1]`.",
      },
      {
        input: "numCourses = 4, prerequisites = [[1,0],[2,0],[3,1],[3,2]]",
        output: "[0, 1, 2, 3]",
        explanation:
          "Course `0` unlocks both `1` and `2`; taking `1` before `2` (smaller ID first) then unlocks `3` → `[0, 1, 2, 3]`.",
      },
    ],
  },
};
