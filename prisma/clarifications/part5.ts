import type { ClarificationMap } from "./types";

export const CLARIFICATIONS_PART_5: ClarificationMap = {
  "last-stone-weight": {
    statement: `You are given an integer array \`stones\` where \`stones[i]\` is the weight of the \`i\`-th stone.

On each turn, you choose the **two heaviest** stones with weights \`x\` and \`y\` (\`x <= y\`) and smash them together:
- If \`x == y\`, both stones are completely destroyed.
- If \`x != y\`, the stone of weight \`x\` is destroyed, and the stone of weight \`y\` has its new weight reduced to \`y - x\`.

Repeat until at most one stone remains, and return the weight of the last remaining stone (or \`0\` if no stones are left).`,
    examples: [
      {
        input: "stones = [2, 7, 4, 1, 8, 1]",
        output: "1",
        explanation:
          "Smash 8 and 7 to leave 1 -> [2, 4, 1, 1, 1]. Smash 4 and 2 to leave 2 -> [2, 1, 1, 1]. Smash 2 and 1 to leave 1 -> [1, 1, 1]. Smash 1 and 1 (both destroyed) -> [1]. The final remaining stone has weight 1.",
      },
      {
        input: "stones = [1]",
        output: "1",
        explanation:
          "Only one stone exists from the start, so no smashes occur and its weight 1 is returned.",
      },
    ],
  },

  "take-gifts-from-richest-pile": {
    statement: `You are given an integer array \`gifts\` representing the number of gifts in each pile, and an integer \`k\`.

Every second for \`k\` seconds:
- Pick the pile with the **maximum** number of gifts (if there is a tie, pick any of the maximum piles).
- Leave behind \`floor(sqrt(pile))\` gifts in that pile (taking away the rest).

Return the **total number of gifts remaining** across all piles after \`k\` seconds.`,
    examples: [
      {
        input: "gifts = [25, 64, 9, 4, 100], k = 4",
        output: "29",
        explanation:
          "Sec 1: 100 -> floor(sqrt(100)) = 10. Sec 2: 64 -> 8. Sec 3: 25 -> 5. Sec 4: 10 -> floor(sqrt(10)) = 3. Remaining piles are [5, 8, 9, 4, 3], summing to 29.",
      },
      {
        input: "gifts = [1, 1, 1, 1], k = 4",
        output: "4",
        explanation:
          "Every pile has 1 gift and floor(sqrt(1)) = 1, so each pile remains unchanged after all 4 seconds. Total = 4.",
      },
    ],
  },

  "kth-largest-element-in-an-array": {
    statement: `Given an unsorted integer array \`nums\` and an integer \`k\`, return the \`k\`-th **largest** element in the array.

Note that this means the \`k\`-th element in descending sorted order (counting duplicates), **not** the \`k\`-th distinct value.`,
    examples: [
      {
        input: "nums = [3, 2, 1, 5, 6, 4], k = 2",
        output: "5",
        explanation:
          "In descending order the elements are [6, 5, 4, 3, 2, 1]. The 2nd largest element is 5.",
      },
      {
        input: "nums = [3, 2, 3, 1, 2, 4, 5, 5, 6], k = 4",
        output: "4",
        explanation:
          "In descending order the elements are [6, 5, 5, 4, 3, 3, 2, 2, 1]. Counting both 5s, the 4th largest element is 4.",
      },
    ],
  },

  "k-closest-points-to-origin": {
    statement: `Given an array of 2D coordinates \`points\` where \`points[i] = [x, y]\` and an integer \`k\`, return the \`k\` points closest to the origin \`(0, 0)\`.

Distance between a point \`(x, y)\` and the origin is Euclidean distance \`sqrt(x^2 + y^2)\`, which orders identically to the squared distance \`x^2 + y^2\`. Return the \`k\` closest points **ordered by increasing squared distance** from the origin.`,
    examples: [
      {
        input: "points = [[1, 3], [-2, 2]], k = 1",
        output: "[[-2, 2]]",
        explanation:
          "Squared distances are 1^2 + 3^2 = 10 for [1, 3] and (-2)^2 + 2^2 = 8 for [-2, 2]. Since 8 < 10, [-2, 2] is the closest point.",
      },
      {
        input: "points = [[3, 3], [5, -1], [-2, 4]], k = 2",
        output: "[[3, 3], [-2, 4]]",
        explanation:
          "Squared distances are 18 for [3, 3], 26 for [5, -1], and 20 for [-2, 4]. The 2 closest points in increasing distance order are [3, 3] and [-2, 4].",
      },
    ],
  },

  "task-scheduler": {
    statement: `You are given an array of uppercase CPU task labels \`tasks\` and a non-negative cooldown integer \`n\`.

Each CPU interval can execute **one** task or stay **idle**. Identical tasks must be separated by at least \`n\` other intervals (either different tasks or idle slots). Tasks may be executed in any order.

Return the **minimum number of CPU intervals** required to finish all tasks.`,
    examples: [
      {
        input: 'tasks = ["A","A","A","B","B","B"], n = 2',
        output: "8",
        explanation:
          "One optimal schedule is A -> B -> idle -> A -> B -> idle -> A -> B. Every identical task is separated by at least 2 intervals, taking 8 intervals total.",
      },
      {
        input: 'tasks = ["A","A","A","B","B","B"], n = 0',
        output: "6",
        explanation:
          "With cooldown n = 0, identical tasks can run back-to-back with no idle intervals, so all 6 tasks finish in 6 intervals.",
      },
    ],
  },

  "reorganize-string": {
    statement: `Given a lowercase English string \`s\`, determine whether its characters can be rearranged into some permutation where **no two adjacent characters are the same**.

Return \`true\` if such a valid rearrangement exists, or \`false\` otherwise.`,
    examples: [
      {
        input: 's = "aab"',
        output: "true",
        explanation:
          'Rearranging to "aba" places no two identical characters next to each other, so it is valid.',
      },
      {
        input: 's = "aaab"',
        output: "false",
        explanation:
          'There are three "a"s and only one "b", so no matter where "b" is placed, at least two "a"s must end up adjacent.',
      },
    ],
  },

  "hand-of-straights": {
    statement: `You are given an integer array \`hand\` representing card values and an integer \`groupSize\`.

Determine whether you can rearrange all cards into groups such that:
- Every group has exact size \`groupSize\`.
- Each group consists of \`groupSize\` **consecutive integers** (e.g., \`[2, 3, 4]\`).
- Every card in \`hand\` is used exactly once.

Return \`true\` if possible, or \`false\` otherwise.`,
    examples: [
      {
        input: "hand = [1, 2, 3, 6, 2, 3, 4, 7, 8], groupSize = 3",
        output: "true",
        explanation:
          "The 9 cards partition cleanly into three consecutive groups of size 3: [1, 2, 3], [2, 3, 4], and [6, 7, 8].",
      },
      {
        input: "hand = [1, 2, 3, 4, 5], groupSize = 4",
        output: "false",
        explanation:
          "5 cards cannot even be divided evenly into groups of size 4, so no valid arrangement exists.",
      },
    ],
  },

  "furthest-building-you-can-reach": {
    statement: `You start at building \`0\` and want to move sequentially from building \`i\` to \`i + 1\` along an array \`heights\`, given \`bricks\` and \`ladders\`.

- If \`heights[i + 1] <= heights[i]\`, moving to the next building is free.
- If \`heights[i + 1] > heights[i]\`, you must spend either \`1\` **ladder** (covers any height difference) or \`heights[i + 1] - heights[i]\` **bricks**.

Assuming you allocate bricks and ladders optimally, return the **furthest 0-based building index** you can reach.`,
    examples: [
      {
        input: "heights = [4, 2, 7, 6, 9, 14, 12], bricks = 5, ladders = 1",
        output: "4",
        explanation:
          "0->1 is free (down). 1->2 needs 5 bricks (0 left). 2->3 is free. 3->4 uses the 1 ladder (0 left). 4->5 needs a climb of 5 with no bricks or ladders left, so you stop at index 4.",
      },
      {
        input:
          "heights = [4, 12, 2, 7, 3, 18, 20, 3, 19], bricks = 10, ladders = 2",
        output: "7",
        explanation:
          "Use the 2 ladders on the two biggest climbs (4->12 of +8 and 3->18 of +15) and use 5 + 2 = 7 bricks on the smaller climbs (2->7 and 18->20). At index 7, the climb 3->19 needs 16 bricks with only 3 left.",
      },
    ],
  },

  "kth-smallest-element-in-sorted-matrix": {
    statement: `Given an \`n x n\` integer \`matrix\` where **every row** is sorted in ascending order (left to right) and **every column** is sorted in ascending order (top to bottom), return the \`k\`-th smallest element in the matrix (1-based).

Note that duplicates count individually—you want the \`k\`-th smallest element in sorted order, not the \`k\`-th distinct value.`,
    examples: [
      {
        input: "matrix = [[1, 5, 9], [10, 11, 13], [12, 13, 15]], k = 8",
        output: "13",
        explanation:
          "All 9 elements in sorted order are [1, 5, 9, 10, 11, 12, 13, 13, 15]. The 8th element (1-based) is 13.",
      },
      {
        input: "matrix = [[-5]], k = 1",
        output: "-5",
        explanation:
          "The matrix has only one element, -5, which is the 1st smallest.",
      },
    ],
  },

  "minimum-cost-to-connect-sticks": {
    statement: `You are given an array \`sticks\` of positive stick lengths.

You can connect any two sticks of lengths \`x\` and \`y\` into a single stick of length \`x + y\` by paying a cost of \`x + y\`. You repeat this operation until only **one** stick remains.

Return the **minimum total cost** needed to connect all sticks into one. If there is only one stick initially, the cost is \`0\`.`,
    examples: [
      {
        input: "sticks = [2, 4, 3]",
        output: "14",
        explanation:
          "First connect 2 and 3 for cost 5 (sticks become [5, 4]). Then connect 5 and 4 for cost 9 (sticks become [9]). Total minimum cost = 5 + 9 = 14.",
      },
      {
        input: "sticks = [1, 8, 3, 5]",
        output: "30",
        explanation:
          "Connect 1+3=4 (cost 4) -> [4, 5, 8]; connect 4+5=9 (cost 9) -> [8, 9]; connect 8+9=17 (cost 17). Total minimum cost = 4 + 9 + 17 = 30.",
      },
    ],
  },

  "ipo-maximize-capital": {
    statement: `You start with initial capital \`w\` and can complete **at most \`k\` distinct projects** to maximize your final capital.

There are \`n\` projects where project \`i\`:
- Requires at least \`capital[i]\` current capital to start (you do **not** lose \`capital[i]\` when starting).
- Adds \`profits[i]\` directly to your current capital upon completion.

Return the **maximum final capital** you can achieve after completing at most \`k\` projects.`,
    examples: [
      {
        input: "k = 2, w = 0, profits = [1, 2, 3], capital = [0, 1, 1]",
        output: "4",
        explanation:
          "Start with w = 0. Only project 0 (capital 0) is affordable; completing it raises capital to 0 + 1 = 1. Now projects 1 and 2 are both affordable; pick project 2 (profit 3) to reach final capital 1 + 3 = 4.",
      },
      {
        input: "k = 3, w = 0, profits = [1, 2, 3], capital = [0, 1, 2]",
        output: "6",
        explanation:
          "Complete project 0 (w becomes 1), then project 1 (w becomes 3), then project 2 (w becomes 6). Total final capital is 6.",
      },
    ],
  },

  "sliding-window-maximum": {
    statement: `You are given an integer array \`nums\` and a window size \`k\`.

A sliding window of length \`k\` starts at the very left (\`nums[0..k-1]\`) and moves one position to the right at each step until it reaches the end of the array.

Return an array containing the **maximum value inside each window** in left-to-right order.`,
    examples: [
      {
        input: "nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3",
        output: "[3, 3, 5, 5, 6, 7]",
        explanation:
          "The 6 windows of size 3 are [1,3,-1]->3, [3,-1,-3]->3, [-1,-3,5]->5, [-3,5,3]->5, [5,3,6]->6, and [3,6,7]->7.",
      },
      {
        input: "nums = [1], k = 1",
        output: "[1]",
        explanation:
          "There is only a single window [1], whose maximum is 1.",
      },
    ],
  },

  subsets: {
    statement: `Given an integer array \`nums\` of **unique** elements (sorted in ascending order), return all possible **subsets** (the power set), including the empty subset \`[]\`.

Return the subsets in the lexicographical order produced by standard start-index exploration (pick an element, recurse forward, then skip to the next element).`,
    examples: [
      {
        input: "nums = [1, 2]",
        output: "[[], [1], [1, 2], [2]]",
        explanation:
          "Starting from [], we branch with 1 -> [1] -> [1, 2], then backtrack and branch with 2 -> [2], yielding all 2^2 = 4 subsets.",
      },
      {
        input: "nums = [0]",
        output: "[[], [0]]",
        explanation:
          "A single element produces 2 subsets: the empty subset [] and [0].",
      },
    ],
  },

  combinations: {
    statement: `Given two integers \`n\` and \`k\`, return all possible **combinations** of \`k\` distinct numbers chosen from the range \`1..n\`.

Numbers inside each combination should be in ascending order, and the output list should be in lexicographical order.`,
    examples: [
      {
        input: "n = 3, k = 2",
        output: "[[1, 2], [1, 3], [2, 3]]",
        explanation:
          "Choosing 2 numbers from {1, 2, 3} gives 3 unique pairs: [1, 2], [1, 3], and [2, 3].",
      },
      {
        input: "n = 1, k = 1",
        output: "[[1]]",
        explanation:
          "There is only one way to choose 1 number from {1}: [1].",
      },
    ],
  },

  "generate-parentheses": {
    statement: `Given an integer \`n\`, generate all strings of length \`2n\` made of \`n\` pairs of **valid (well-formed)** parentheses.

A string is well-formed if every opening \`'('\` has a matching closing \`')'\` and no prefix ever has more \`')'\` than \`'('\`. Order the results by exploring \`'('\` branches before \`')'\` branches.`,
    examples: [
      {
        input: "n = 2",
        output: '["(())", "()()"]',
        explanation:
          'With 2 pairs, the only balanced strings are "(())" (nested) and "()()" (side-by-side). Invalid orderings like ")()(" are excluded.',
      },
      {
        input: "n = 1",
        output: '["()"]',
        explanation: 'With 1 pair, the only well-formed string is "()".',
      },
    ],
  },

  "letter-combinations-phone": {
    statement: `Given a string \`digits\` containing digits from \`'2'\` to \`'9'\`, return all possible letter combinations that the number could represent on a classic telephone keypad:
- \`2\`: \`abc\`, \`3\`: \`def\`, \`4\`: \`ghi\`, \`5\`: \`jkl\`
- \`6\`: \`mno\`, \`7\`: \`pqrs\`, \`8\`: \`tuv\`, \`9\`: \`wxyz\`

Return the combinations in alphabetical order. If \`digits\` is empty, return \`[]\`.`,
    examples: [
      {
        input: 'digits = "23"',
        output: '["ad","ae","af","bd","be","bf","cd","ce","cf"]',
        explanation:
          "Digit '2' maps to {a, b, c} and '3' maps to {d, e, f}. Pairing each letter of '2' with each letter of '3' yields 3 * 3 = 9 strings.",
      },
      {
        input: 'digits = ""',
        output: "[]",
        explanation:
          "An empty digit string produces no letter combinations, so return an empty list.",
      },
    ],
  },

  "subsets-ii": {
    statement: `Given an integer array \`nums\` that **may contain duplicate values**, return all **unique subsets** (no duplicate subsets in the answer).

Each subset should have its elements in non-decreasing order, and the result list should follow standard sorted start-index order.`,
    examples: [
      {
        input: "nums = [1, 2, 2]",
        output: "[[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]",
        explanation:
          "Even though 2 appears twice, [1, 2] and [2] are included only once each, while [1, 2, 2] and [2, 2] use both copies of 2.",
      },
      {
        input: "nums = [0]",
        output: "[[], [0]]",
        explanation:
          "With a single element 0, the unique subsets are [] and [0].",
      },
    ],
  },

  "combination-sum": {
    statement: `Given an array of **distinct** positive integers \`candidates\` (sorted ascending) and an integer \`target\`, return all unique combinations of numbers from \`candidates\` that sum to \`target\`.

The same number from \`candidates\` may be chosen an **unlimited number of times**. Two combinations are unique if the frequency of at least one chosen number differs.`,
    examples: [
      {
        input: "candidates = [2, 3, 6, 7], target = 7",
        output: "[[2, 2, 3], [7]]",
        explanation:
          "2 + 2 + 3 = 7 (reusing 2 twice) and 7 = 7 are the only unique combinations that sum to 7.",
      },
      {
        input: "candidates = [2], target = 1",
        output: "[]",
        explanation:
          "The smallest available candidate is 2, which already exceeds target 1, so no combination exists.",
      },
    ],
  },

  "combination-sum-ii": {
    statement: `Given an array of positive integers \`candidates\` (which **may contain duplicates**) and an integer \`target\`, return all unique combinations of elements in \`candidates\` that sum to \`target\`.

Each element in \`candidates\` may be used **at most once** per combination, and the output must not contain duplicate combinations. Each combination should be sorted in non-decreasing order.`,
    examples: [
      {
        input: "candidates = [10, 1, 2, 7, 6, 1, 5], target = 8",
        output: "[[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]",
        explanation:
          "Since 1 appears twice in candidates, [1, 1, 6] is valid. [1, 7] and [1, 2, 5] appear only once even though either 1 could have been used.",
      },
      {
        input: "candidates = [2, 5, 2, 1, 2], target = 5",
        output: "[[1, 2, 2], [5]]",
        explanation:
          "Using 1 and two of the 2s sums to 5 ([1, 2, 2]), and using 5 alone also sums to 5 ([5]).",
      },
    ],
  },

  "combination-sum-iii": {
    statement: `Find all valid combinations of exactly \`k\` **distinct** digits chosen from \`1..9\` whose sum equals \`n\`.

Each digit from \`1\` to \`9\` can be used **at most once** per combination. Return the combinations in lexicographical order (with digits sorted ascending inside each combination).`,
    examples: [
      {
        input: "k = 3, n = 7",
        output: "[[1, 2, 4]]",
        explanation:
          "1 + 2 + 4 = 7 is the only set of 3 distinct digits from 1..9 that adds up to 7.",
      },
      {
        input: "k = 3, n = 9",
        output: "[[1, 2, 6], [1, 3, 5], [2, 3, 4]]",
        explanation:
          "There are exactly 3 triples of distinct digits in 1..9 summing to 9: 1+2+6, 1+3+5, and 2+3+4.",
      },
    ],
  },

  permutations: {
    statement: `Given an array \`nums\` of **distinct** integers, return all possible **permutations** (all \`n!\` orderings of the elements) in standard backtracking order.`,
    examples: [
      {
        input: "nums = [1, 2]",
        output: "[[1, 2], [2, 1]]",
        explanation:
          "There are 2! = 2 ways to arrange 1 and 2: starting with 1 gives [1, 2], and starting with 2 gives [2, 1].",
      },
      {
        input: "nums = [1]",
        output: "[[1]]",
        explanation:
          "A single-element array has only 1! = 1 permutation: [1].",
      },
    ],
  },

  "permutations-ii": {
    statement: `Given an integer array \`nums\` that **may contain duplicates**, return all possible **unique permutations** in lexicographical order.

No two permutations in the output should be identical.`,
    examples: [
      {
        input: "nums = [1, 1, 2]",
        output: "[[1, 1, 2], [1, 2, 1], [2, 1, 1]]",
        explanation:
          "Although 3 elements normally have 6 orderings, swapping the two identical 1s produces the same arrangement, leaving 3 unique permutations.",
      },
      {
        input: "nums = [2, 2]",
        output: "[[2, 2]]",
        explanation:
          "All elements are identical, so [2, 2] is the only unique permutation.",
      },
    ],
  },

  "word-search": {
    statement: `Given an \`m x n\` character grid \`board\` and a string \`word\`, return \`true\` if \`word\` exists in the grid, or \`false\` otherwise.

The word must be formed by sequentially adjacent cells—moving **horizontally or vertically** (up, down, left, right)—and the **same cell cannot be visited more than once** in a single path.`,
    examples: [
      {
        input:
          'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"',
        output: "true",
        explanation:
          "Start at (0,0)='A' -> (0,1)='B' -> (0,2)='C' -> (1,2)='C' -> (2,2)='E' -> (2,1)='D', spelling \"ABCCED\" without reusing any cell.",
      },
      {
        input:
          'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCB"',
        output: "false",
        explanation:
          "After tracing (0,0)='A' -> (0,1)='B' -> (0,2)='C', the only adjacent 'B' is (0,1), which was already used in the current path.",
      },
    ],
  },

  "palindrome-partitioning": {
    statement: `Given a string \`s\`, split \`s\` into one or more contiguous substrings such that **every substring in the split is a palindrome** (reads the same forwards and backwards).

Return all possible valid palindrome partitionings of \`s\`.`,
    examples: [
      {
        input: 's = "aab"',
        output: '[["a","a","b"],["aa","b"]]',
        explanation:
          'We can cut after every character -> ["a", "a", "b"], or group the palindrome "aa" together -> ["aa", "b"]. Both partitions consist purely of palindromes.',
      },
      {
        input: 's = "a"',
        output: '[["a"]]',
        explanation:
          'A single character is always a palindrome, so the only partitioning is [["a"]].',
      },
    ],
  },

  "beautiful-arrangement": {
    statement: `Suppose you have the integers \`1\` through \`n\`. A 1-indexed permutation \`perm[1..n]\` is called a **beautiful arrangement** if for every position \`i\` (\`1 <= i <= n\`), **at least one** of the following holds:
- \`perm[i]\` is divisible by \`i\` (\`perm[i] % i == 0\`), **or**
- \`i\` is divisible by \`perm[i]\` (\`i % perm[i] == 0\`).

Given \`n\`, return the total number of beautiful arrangements.`,
    examples: [
      {
        input: "n = 2",
        output: "2",
        explanation:
          "Both [1, 2] (1%1==0, 2%2==0) and [2, 1] (2%1==0, 2%1==0) satisfy the divisibility rule at every position.",
      },
      {
        input: "n = 3",
        output: "3",
        explanation:
          "The 3 valid permutations of {1, 2, 3} are [1, 2, 3], [2, 1, 3], and [3, 2, 1]. Any permutation putting 3 at index 2 fails because neither 3%2==0 nor 2%3==0.",
      },
    ],
  },

  "n-queens-ii": {
    statement: `The **N-Queens** puzzle asks you to place \`n\` queens on an \`n x n\` chessboard so that **no two queens attack each other**.

Two queens attack each other if they share the same **row**, **column**, or **diagonal** (either main diagonal or anti-diagonal).

Given an integer \`n\`, return the **total number of distinct valid board configurations**.`,
    examples: [
      {
        input: "n = 4",
        output: "2",
        explanation:
          "On a 4x4 board, there are exactly 2 valid placements (mirror images of each other): queens in columns [1, 3, 0, 2] or [2, 0, 3, 1] across rows 0..3.",
      },
      {
        input: "n = 1",
        output: "1",
        explanation:
          "On a 1x1 board, placing the single queen at (0, 0) is the 1 valid solution.",
      },
    ],
  },

  "longest-common-prefix": {
    statement: `Given an array of strings \`strs\`, return the **longest common prefix** string shared by **every** string in \`strs\`.

If there is no common prefix among all strings (or if any string is empty), return \`""\`.`,
    examples: [
      {
        input: 'strs = ["flower", "flow", "flight"]',
        output: '"fl"',
        explanation:
          'All three strings begin with "fl", but at index 2 they differ ("o" vs "o" vs "i"), so the longest common prefix is "fl".',
      },
      {
        input: 'strs = ["dog", "racecar", "car"]',
        output: '""',
        explanation:
          "The strings do not even share the same first letter ('d', 'r', 'c'), so the longest common prefix is empty.",
      },
    ],
  },

  "counting-words-with-prefix": {
    statement: `Given an array of strings \`words\` and a target string \`pref\`, return the number of strings in \`words\` that contain \`pref\` as a **prefix** (i.e., begin with the exact characters of \`pref\`).`,
    examples: [
      {
        input: 'words = ["pay","attention","practice","attend"], pref = "at"',
        output: "2",
        explanation:
          'Only "attention" and "attend" start with "at", giving a count of 2.',
      },
      {
        input: 'words = ["leetcode","win","loops"], pref = "code"',
        output: "0",
        explanation:
          'None of the words start with "code" ("leetcode" contains "code" at the end, not as a prefix), so return 0.',
      },
    ],
  },

  "replace-words": {
    statement: `You are given a list of root words \`dictionary\` and a space-separated \`sentence\`.

A word in \`sentence\` is a **derivative** of a root if the root is a prefix of that word. Replace every derivative in \`sentence\` with its **shortest** matching root from \`dictionary\`. Words with no matching root remain unchanged.

Return the resulting space-separated sentence.`,
    examples: [
      {
        input:
          'dictionary = ["cat","bat","rat"], sentence = "the cattle was rattled by the battery"',
        output: '"the cat was rat by the bat"',
        explanation:
          '"cattle" -> "cat", "rattled" -> "rat", and "battery" -> "bat". Words without matching roots ("the", "was", "by") stay as they are.',
      },
      {
        input: 'dictionary = ["a","aa","aaa"], sentence = "a aa a aaaa aaa"',
        output: '"a a a a a"',
        explanation:
          'Every word starts with "a", which is the shortest matching root in dictionary, so every word becomes "a".',
      },
    ],
  },

  "longest-word-in-dictionary": {
    statement: `Given an array of strings \`words\`, return the **longest** word in \`words\` that can be built **one character at a time** from other words in \`words\`—meaning **every non-empty prefix** of the word must also exist in \`words\`.

If multiple words tie for the maximum length, return the **lexicographically smallest** one. If no valid word exists, return \`""\`.`,
    examples: [
      {
        input: 'words = ["w","wo","wor","worl","world"]',
        output: '"world"',
        explanation:
          '"world" can be built step by step because "w", "wo", "wor", and "worl" are all present in words.',
      },
      {
        input: 'words = ["a","banana","app","appl","ap","apply","apple"]',
        output: '"apple"',
        explanation:
          'Both "apple" and "apply" have all prefixes ("a", "ap", "app", "appl") in words, while "banana" is missing "b". Between "apple" and "apply", "apple" is lexicographically smaller.',
      },
    ],
  },

  "short-encoding-of-words": {
    statement: `A valid encoding of a list \`words\` combines them into a single reference string \`s\` using \`'#'\` as a terminator, so each word is recovered by reading from some start index up to the next \`'#'\`.

Because a word that is a **suffix** of another word (e.g., \`"me"\` inside \`"time#"\`) can reuse that word's ending without adding extra characters, you only need to write words that are not suffixes of other kept words (plus one \`'#'\` per kept word).

Return the **minimum possible length** of a valid reference string \`s\`.`,
    examples: [
      {
        input: 'words = ["time", "me", "bell"]',
        output: "10",
        explanation:
          '"me" is a suffix of "time", so the reference string "time#bell#" (length 10) encodes all three words: "time" at index 0, "me" at index 2, and "bell" at index 5.',
      },
      {
        input: 'words = ["t"]',
        output: "2",
        explanation:
          'A single word "t" encodes as "t#", which has length 2.',
      },
    ],
  },

  "search-suggestions-system": {
    statement: `You are given an array of string \`products\` and a string \`searchWord\`.

Design an autocomplete system that, after **each character** of \`searchWord\` is typed (forming prefixes \`searchWord[0..0]\`, \`searchWord[0..1]\`, ..., \`searchWord\`), returns a list of at most **3** product names from \`products\` that start with the current prefix.

If more than 3 products match, return the **3 lexicographically smallest** ones. Return a list of lists, one per prefix.`,
    examples: [
      {
        input:
          'products = ["mobile","mouse","moneypot","monitor","mousepad"], searchWord = "mouse"',
        output:
          '[["mobile","moneypot","monitor"],["mobile","moneypot","monitor"],["mouse","mousepad"],["mouse","mousepad"],["mouse","mousepad"]]',
        explanation:
          'Sorted products are ["mobile","moneypot","monitor","mouse","mousepad"]. Prefixes "m" and "mo" match all 5, so top 3 are returned; prefixes "mou", "mous", and "mouse" match only ["mouse", "mousepad"].',
      },
      {
        input: 'products = ["havana"], searchWord = "tat"',
        output: "[[],[],[]]",
        explanation:
          'None of the prefixes "t", "ta", or "tat" match "havana", so each keystroke returns an empty suggestion list.',
      },
    ],
  },

  "extra-characters-in-a-string": {
    statement: `You are given a string \`s\` and an array of strings \`dictionary\`.

You want to break \`s\` into one or more **non-overlapping substrings** such that each chosen substring appears in \`dictionary\` (words in \`dictionary\` may be reused any number of times). Any character of \`s\` not covered by a chosen dictionary word counts as an **extra character**.

Return the **minimum number of extra characters** left over.`,
    examples: [
      {
        input: 's = "leetscode", dictionary = ["leet","code","leetcode"]',
        output: "1",
        explanation:
          'Pick "leet" (indices 0..3) and "code" (indices 5..8). Only the single character "s" at index 4 is left unmatched, so minimum extra characters = 1.',
      },
      {
        input: 's = "sayhelloworld", dictionary = ["hello","world"]',
        output: "3",
        explanation:
          'Match "hello" and "world" at the end of s, leaving the 3 characters "say" uncovered.',
      },
    ],
  },

  "camelcase-matching": {
    statement: `Given an array of strings \`queries\` and a string \`pattern\`, a query **matches** \`pattern\` if you can insert zero or more **lowercase** English letters anywhere in \`pattern\` to make it equal to the query.

Notice that you **cannot** insert uppercase letters, nor delete or reorder characters of \`pattern\`. Return an integer array of the same length as \`queries\` where entry \`i\` is \`1\` if \`queries[i]\` matches \`pattern\` and \`0\` otherwise.`,
    examples: [
      {
        input: 'queries = ["FooBar","FooBarTest","FootBall"], pattern = "FB"',
        output: "[1, 0, 1]",
        explanation:
          '"FooBar" = F+oo+B+ar (match) and "FootBall" = F+oot+B+all (match). "FooBarTest" fails because it has an extra uppercase "T" not in "FB".',
      },
      {
        input: 'queries = ["FooBar","FooBarTest","FootBall"], pattern = "FoBa"',
        output: "[1, 0, 1]",
        explanation:
          '"FooBar" = Fo+o+Ba+r (1) and "FootBall" = Fo+ot+Ba+ll (1). "FooBarTest" has an unmatched uppercase "T" (0).',
      },
    ],
  },

  "single-number": {
    statement: `Given a non-empty integer array \`nums\`, every element appears **exactly twice** except for one unique element that appears **once**.

Find and return that single unique element. Aim for \`O(n)\` time complexity and \`O(1)\` extra space.`,
    examples: [
      {
        input: "nums = [4, 1, 2, 1, 2]",
        output: "4",
        explanation:
          "1 and 2 each appear twice, while 4 appears only once.",
      },
      {
        input: "nums = [1]",
        output: "1",
        explanation:
          "1 is the only element in the array, so it is the unique element.",
      },
    ],
  },

  "power-of-two": {
    statement: `Given an integer \`n\`, return \`true\` if \`n\` is a **power of two** (i.e., \`n == 2^x\` for some non-negative integer \`x\`), and \`false\` otherwise.

Note that \`0\` and all negative integers are **not** powers of two, while \`1 = 2^0\` **is** a power of two.`,
    examples: [
      {
        input: "n = 16",
        output: "true",
        explanation:
          "16 = 2^4 (binary 10000 has exactly one set bit), so return true.",
      },
      {
        input: "n = 3",
        output: "false",
        explanation:
          "3 lies between 2^1 = 2 and 2^2 = 4 (binary 11 has two set bits), so it is not a power of two.",
      },
    ],
  },

  "number-of-1-bits": {
    statement: `Given a positive integer \`n\`, return the number of **set bits** (bits equal to \`1\`) in its binary representation—also known as its **Hamming weight**.`,
    examples: [
      {
        input: "n = 11",
        output: "3",
        explanation:
          "11 in binary is 1011, which contains three '1' bits.",
      },
      {
        input: "n = 128",
        output: "1",
        explanation:
          "128 = 2^7 in binary is 10000000, which contains exactly one '1' bit.",
      },
    ],
  },

  "missing-number": {
    statement: `Given an array \`nums\` containing \`n\` **distinct** integers taken from the range \`[0, n]\`, return the **one number** in \`[0, n]\` that is missing from \`nums\`.

Aim for \`O(n)\` time complexity and \`O(1)\` extra space.`,
    examples: [
      {
        input: "nums = [3, 0, 1]",
        output: "2",
        explanation:
          "With n = 3, the full range [0..3] is {0, 1, 2, 3}. Every value except 2 is present in nums.",
      },
      {
        input: "nums = [0, 1]",
        output: "2",
        explanation:
          "With n = 2, the full range [0..2] is {0, 1, 2}. Both 0 and 1 appear, so 2 is the missing number.",
      },
    ],
  },

  "counting-bits": {
    statement: `Given a non-negative integer \`n\`, return an array \`ans\` of length \`n + 1\` where for each index \`i\` (\`0 <= i <= n\`), \`ans[i]\` is the number of \`1\`-bits in the binary representation of \`i\`.

Try to compute the entire array in \`O(n)\` total time.`,
    examples: [
      {
        input: "n = 5",
        output: "[0, 1, 1, 2, 1, 2]",
        explanation:
          "Binary representations for 0..5 are 0 (0 ones), 1 (1), 10 (1), 11 (2), 100 (1), and 101 (2).",
      },
      {
        input: "n = 2",
        output: "[0, 1, 1]",
        explanation:
          "0 -> 0 (0 ones), 1 -> 1 (1 one), 2 -> 10 (1 one), giving [0, 1, 1].",
      },
    ],
  },

  "hamming-distance": {
    statement: `The **Hamming distance** between two non-negative integers \`x\` and \`y\` is the number of bit positions at which their binary representations differ.

Given \`x\` and \`y\`, return their Hamming distance.`,
    examples: [
      {
        input: "x = 1, y = 4",
        output: "2",
        explanation:
          "In 3-bit binary, 1 is 001 and 4 is 100. They differ at bit positions 0 and 2 (two positions total).",
      },
      {
        input: "x = 3, y = 1",
        output: "1",
        explanation:
          "In binary, 3 is 11 and 1 is 01. They differ at only 1 bit position.",
      },
    ],
  },

  "single-number-ii": {
    statement: `Given an integer array \`nums\` where every element appears **three times** except for **one** element that appears **exactly once**, find and return that single unique element.

Aim for \`O(n)\` time complexity and \`O(1)\` extra space.`,
    examples: [
      {
        input: "nums = [2, 2, 3, 2]",
        output: "3",
        explanation:
          "2 appears three times while 3 appears only once, so return 3.",
      },
      {
        input: "nums = [0, 1, 0, 1, 0, 1, 99]",
        output: "99",
        explanation:
          "Both 0 and 1 appear three times each; 99 appears only once.",
      },
    ],
  },

  "single-number-iii": {
    statement: `Given an integer array \`nums\` in which **exactly two** distinct elements appear **once** and every other element appears **twice**, return the two unique elements (in any order).

Aim for \`O(n)\` time complexity and \`O(1)\` extra space.`,
    examples: [
      {
        input: "nums = [1, 2, 1, 3, 2, 5]",
        output: "[3, 5]",
        explanation:
          "1 and 2 each appear twice; 3 and 5 appear only once, so [3, 5] (or [5, 3]) is returned.",
      },
      {
        input: "nums = [-1, 0]",
        output: "[-1, 0]",
        explanation:
          "Both -1 and 0 appear once, so both are returned.",
      },
    ],
  },

  "bitwise-and-of-numbers-range": {
    statement: `Given two non-negative integers \`left\` and \`right\` representing an inclusive interval \`[left, right]\`, return the **bitwise AND** of all integers in this range: \`left & (left + 1) & ... & right\`.`,
    examples: [
      {
        input: "left = 5, right = 7",
        output: "4",
        explanation:
          "5 = 101, 6 = 110, 7 = 111 in binary. Their bitwise AND is 101 & 110 & 111 = 100, which equals 4.",
      },
      {
        input: "left = 0, right = 0",
        output: "0",
        explanation:
          "The range contains only 0, so the bitwise AND is 0.",
      },
    ],
  },

  "sum-of-two-integers": {
    statement: `Given two integers \`a\` and \`b\` (which may be positive, negative, or zero), return their sum \`a + b\` **without using the \`+\` or \`-\` arithmetic operators**.`,
    examples: [
      {
        input: "a = 1, b = 2",
        output: "3",
        explanation:
          "In binary, 1 (01) and 2 (10) have no overlapping 1-bits, so XOR gives 11 (3) with carry 0.",
      },
      {
        input: "a = 2, b = 3",
        output: "5",
        explanation:
          "2 (010) ^ 3 (011) = 001 (sum without carry), while (2 & 3) << 1 = 100 (carry of 4). Combining 001 and 100 gives 101 = 5.",
      },
    ],
  },
};
