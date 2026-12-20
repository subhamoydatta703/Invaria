import type { ClarificationMap } from "./types";

export const CLARIFICATIONS_PART_6: ClarificationMap = {
  "minimum-path-sum": {
    statement: `Given an \`m x n\` \`grid\` filled with non-negative integers, find a path from the **top-left** cell \`(0, 0)\` to the **bottom-right** cell \`(m - 1, n - 1)\` that **minimizes** the sum of all numbers along the path.

At each step, you may move only **down** or **right**.`,
    examples: [
      {
        input: "grid = [[1, 3, 1], [1, 5, 1], [4, 2, 1]]",
        output: "7",
        explanation:
          "The path 1 -> 3 -> 1 -> 1 -> 1 (right, right, down, down) has sum 7, which is smaller than every other down/right path.",
      },
      {
        input: "grid = [[1, 2, 3], [4, 5, 6]]",
        output: "12",
        explanation:
          "The path 1 -> 2 -> 3 -> 6 sums to 12, beating 1 -> 2 -> 5 -> 6 (14) and 1 -> 4 -> 5 -> 6 (16).",
      },
    ],
  },

  "unique-paths-ii": {
    statement: `You are given an \`m x n\` integer matrix \`obstacleGrid\` where \`0\` marks an **open** cell and \`1\` marks an **obstacle** cell.

A robot starts at the top-left corner \`(0, 0)\` and wants to reach the bottom-right corner \`(m - 1, n - 1)\`, moving only **down** or **right** and never stepping onto an obstacle.

Return the total number of distinct valid paths. If either the start or destination cell is an obstacle, return \`0\`.`,
    examples: [
      {
        input: "obstacleGrid = [[0, 0, 0], [0, 1, 0], [0, 0, 0]]",
        output: "2",
        explanation:
          "The center cell (1, 1) is blocked, leaving exactly 2 routes around it: Right -> Right -> Down -> Down, and Down -> Down -> Right -> Right.",
      },
      {
        input: "obstacleGrid = [[1, 0]]",
        output: "0",
        explanation:
          "The starting cell (0, 0) itself is an obstacle, so no path can begin.",
      },
    ],
  },

  "triangle-min-path": {
    statement: `Given a \`triangle\` array of integers where row \`r\` has \`r + 1\` elements, return the **minimum path sum** from the top (row \`0\`) to the bottom (last row).

From position \`(r, c)\` on row \`r\`, you may step only to the two adjacent positions directly below it on row \`r + 1\`: \`(r + 1, c)\` or \`(r + 1, c + 1)\`.`,
    examples: [
      {
        input: "triangle = [[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]]",
        output: "11",
        explanation:
          "Choosing 2 -> 3 -> 5 -> 1 (indices 0 -> 0 -> 1 -> 1) produces the minimum total sum 2 + 3 + 5 + 1 = 11.",
      },
      {
        input: "triangle = [[-10]]",
        output: "-10",
        explanation:
          "The triangle has only one row and one element, so the path sum is -10.",
      },
    ],
  },

  "maximal-square": {
    statement: `Given an \`m x n\` binary \`matrix\` filled with characters \`'0'\` and \`'1'\`, find the largest **square** submatrix containing **only \`'1'\`s** and return its **area** (\`side * side\`).

If the matrix contains no \`'1'\`s, return \`0\`.`,
    examples: [
      {
        input:
          'matrix = [["1","0","1","0","0"],["1","0","1","1","1"],["1","1","1","1","1"],["1","0","0","1","0"]]',
        output: "4",
        explanation:
          "The largest all-'1' square is 2x2 (for example, rows 1..2 and cols 2..3), which has area 2 * 2 = 4.",
      },
      {
        input: 'matrix = [["0"]]',
        output: "0",
        explanation:
          "There are no '1' cells in the matrix, so the largest square area is 0.",
      },
    ],
  },

  "longest-common-subsequence": {
    statement: `Given two strings \`text1\` and \`text2\`, return the **length** of their **longest common subsequence** (or \`0\` if they share no characters).

A **subsequence** of a string is formed by deleting zero or more characters without changing the relative order of the remaining characters (e.g., \`"ace"\` is a subsequence of \`"abcde"\`).`,
    examples: [
      {
        input: 'text1 = "abcde", text2 = "ace"',
        output: "3",
        explanation:
          'The longest subsequence present in both strings is "ace", which has length 3.',
      },
      {
        input: 'text1 = "abc", text2 = "def"',
        output: "0",
        explanation:
          "The two strings share no characters at all, so the longest common subsequence has length 0.",
      },
    ],
  },

  "delete-operation-for-two-strings": {
    statement: `Given two strings \`word1\` and \`word2\`, return the **minimum number of single-character deletions** needed to make \`word1\` and \`word2\` identical.

In one step, you may delete any single character from either \`word1\` or \`word2\`.`,
    examples: [
      {
        input: 'word1 = "sea", word2 = "eat"',
        output: "2",
        explanation:
          'Delete "s" from "sea" to get "ea", and delete "t" from "eat" to get "ea". That takes 2 deletions total.',
      },
      {
        input: 'word1 = "leetcode", word2 = "etco"',
        output: "4",
        explanation:
          'Keep the shared subsequence "etco" and delete the other 4 characters ("l", "e", "d", "e") from "leetcode".',
      },
    ],
  },

  "longest-palindromic-subsequence": {
    statement: `Given a string \`s\`, return the **length** of the longest **palindromic subsequence** inside \`s\`.

Unlike a substring, a subsequence does **not** need to be contiguous—you may delete any characters as long as the remaining characters stay in their original relative order and read the same forwards and backwards.`,
    examples: [
      {
        input: 's = "bbbab"',
        output: "4",
        explanation:
          'Deleting the single "a" leaves the subsequence "bbbb", which is a palindrome of length 4.',
      },
      {
        input: 's = "cbbd"',
        output: "2",
        explanation:
          'The longest palindromic subsequence is "bb", with length 2.',
      },
    ],
  },

  "palindromic-substrings": {
    statement: `Given a string \`s\`, return the **total number of palindromic substrings** in \`s\`.

A **substring** is a contiguous sequence of characters inside \`s\`. Substrings with different start or end indices are counted separately even if they have the same characters.`,
    examples: [
      {
        input: 's = "abc"',
        output: "3",
        explanation:
          'Only the 3 single-character substrings "a", "b", and "c" are palindromes.',
      },
      {
        input: 's = "aaa"',
        output: "6",
        explanation:
          'All 6 substrings are palindromes: three of length 1 ("a", "a", "a"), two of length 2 ("aa", "aa"), and one of length 3 ("aaa").',
      },
    ],
  },

  "longest-palindromic-substring": {
    statement: `Given a string \`s\`, return the **length** of the longest **contiguous palindromic substring** in \`s\`.

A palindrome reads identically forwards and backwards (every single character is a palindrome of length \`1\`).`,
    examples: [
      {
        input: 's = "babad"',
        output: "3",
        explanation:
          'Both "bab" (indices 0..2) and "aba" (indices 1..3) are contiguous palindromes of maximum length 3.',
      },
      {
        input: 's = "cbbd"',
        output: "2",
        explanation:
          'The longest contiguous palindrome inside "cbbd" is "bb", which has length 2.',
      },
    ],
  },

  "target-sum": {
    statement: `You are given an integer array \`nums\` of non-negative integers and an integer \`target\`.

You must place either a \`+\` or a \`-\` sign in front of **every** element in \`nums\` and sum the resulting expression. Return the **number of distinct sign assignments** whose expression evaluates to \`target\`.`,
    examples: [
      {
        input: "nums = [1, 1, 1, 1, 1], target = 3",
        output: "5",
        explanation:
          "To reach 3 from five 1s, exactly one 1 must be negated and four kept positive (+4 - 1 = 3). Picking which of the 5 positions gets '-' gives 5 distinct ways.",
      },
      {
        input: "nums = [1], target = 1",
        output: "1",
        explanation:
          "Only the assignment +1 equals 1 (while -1 equals -1), so there is 1 valid way.",
      },
    ],
  },

  "stock-with-cooldown": {
    statement: `You are given an array \`prices\` where \`prices[i]\` is the stock price on day \`i\`.

You may complete as many buy/sell transactions as you want under two rules:
- You may hold **at most one share** at a time (you must sell before buying again).
- After you **sell** a share on day \`i\`, you must wait **1 cooldown day** (you cannot buy on day \`i + 1\`).

Return the **maximum total profit** you can achieve.`,
    examples: [
      {
        input: "prices = [1, 2, 3, 0, 2]",
        output: "3",
        explanation:
          "Buy on day 0 (price 1), sell on day 1 (price 2, profit +1), cooldown on day 2, buy on day 3 (price 0), and sell on day 4 (price 2, profit +2). Total profit = 3.",
      },
      {
        input: "prices = [1]",
        output: "0",
        explanation:
          "With only one day, you cannot both buy and sell, so maximum profit is 0.",
      },
    ],
  },

  "stock-with-transaction-fee": {
    statement: `You are given an array \`prices\` where \`prices[i]\` is the stock price on day \`i\`, and a non-negative integer \`fee\` representing a flat **transaction fee** paid once per completed buy+sell cycle.

You may complete as many non-overlapping transactions as you like (holding at most one share at a time). Return the **maximum total profit** after subtracting transaction fees.`,
    examples: [
      {
        input: "prices = [1, 3, 2, 8, 4, 9], fee = 2",
        output: "8",
        explanation:
          "Buy at 1 and sell at 8 for net profit (8 - 1 - 2) = 5, then buy at 4 and sell at 9 for net profit (9 - 4 - 2) = 3. Total profit = 5 + 3 = 8.",
      },
      {
        input: "prices = [1, 3, 7, 5, 10, 3], fee = 3",
        output: "6",
        explanation:
          "Because the fee is 3, selling at 7 and rebuying at 5 loses money after fees. One single trade—buy at 1, sell at 10—gives the maximum profit 10 - 1 - 3 = 6.",
      },
    ],
  },

  "interleaving-string": {
    statement: `Given three strings \`s1\`, \`s2\`, and \`s3\`, determine whether \`s3\` can be formed by **interleaving** \`s1\` and \`s2\`.

An interleaving merges all characters of \`s1\` and all characters of \`s2\` into \`s3\` such that the **relative order** of characters within \`s1\` is preserved and the **relative order** of characters within \`s2\` is preserved. Return \`true\` if possible, or \`false\` otherwise.`,
    examples: [
      {
        input: 's1 = "aabcc", s2 = "dbbca", s3 = "aadbbcbcac"',
        output: "true",
        explanation:
          'We can weave s1 ("aa" + "bc" + "c") and s2 ("dbbc" + "a") in order to form "aa" + "dbbc" + "bc" + "a" + "c" = "aadbbcbcac".',
      },
      {
        input: 's1 = "aabcc", s2 = "dbbca", s3 = "aadbbbaccc"',
        output: "false",
        explanation:
          'No split preserves both s1 and s2 in order—matching "aadbbba" forces consuming the final "a" of s2 before s1 can supply the remaining "b" and "c"s.',
      },
    ],
  },

  "edit-distance": {
    statement: `Given two strings \`word1\` and \`word2\`, return the **minimum number of operations** required to transform \`word1\` into \`word2\`.

In a single operation, you may perform any one of:
- **Insert** a character at any position.
- **Delete** a character at any position.
- **Replace** any single character with another character.`,
    examples: [
      {
        input: 'word1 = "horse", word2 = "ros"',
        output: "3",
        explanation:
          'horse -> rorse (replace "h" with "r") -> rose (delete "r") -> ros (delete "e"). Total = 3 operations.',
      },
      {
        input: 'word1 = "intention", word2 = "execution"',
        output: "5",
        explanation:
          'intention -> inention (delete "t") -> enention (replace "i" with "e") -> exention (replace "n" with "x") -> exection (replace "n" with "c") -> execution (insert "u"). Total = 5 operations.',
      },
    ],
  },

  "distinct-subsequences": {
    statement: `Given two strings \`s\` and \`t\`, return the **number of distinct subsequences of \`s\`** that are equal to \`t\`.

Two subsequences are considered distinct if they are formed using **different sets of character indices** from \`s\`, even if the letters match.`,
    examples: [
      {
        input: 's = "rabbbit", t = "rabbit"',
        output: "3",
        explanation:
          's has three consecutive "b"s while t needs two, so dropping any 1 of the 3 "b"s produces "rabbit"—3 distinct index selections.',
      },
      {
        input: 's = "babgbag", t = "bag"',
        output: "5",
        explanation:
          'There are 5 distinct ways to pick indices (i < j < k) in "babgbag" spelling "bag": (0,1,3), (0,1,6), (0,5,6), (2,5,6), and (4,5,6).',
      },
    ],
  },

  "burst-balloons": {
    statement: `You are given an integer array \`nums\` where \`nums[i]\` is the number painted on the \`i\`-th balloon.

When you burst balloon \`i\`, you earn \`nums[left] * nums[i] * nums[right]\` coins, where \`left\` and \`right\` are the **currently remaining** adjacent balloons (if \`i\` is on an edge, treat an out-of-bounds neighbor as \`1\`). Once burst, balloon \`i\` disappears and its neighbors become adjacent.

Return the **maximum total coins** you can collect by bursting all balloons in an optimal order.`,
    examples: [
      {
        input: "nums = [3, 1, 5, 8]",
        output: "167",
        explanation:
          "Burst 1 (+3*1*5=15 -> [3,5,8]), burst 5 (+3*5*8=120 -> [3,8]), burst 3 (+1*3*8=24 -> [8]), then burst 8 (+1*8*1=8). Total = 15 + 120 + 24 + 8 = 167.",
      },
      {
        input: "nums = [1, 5]",
        output: "10",
        explanation:
          "Burst 1 first (+1*1*5 = 5 -> [5]), then burst 5 (+1*5*1 = 5). Total = 10 coins.",
      },
    ],
  },

  "redundant-connection": {
    statement: `A connected undirected tree of \`n\` nodes labeled \`1..n\` originally had \`n - 1\` edges, and then **one extra undirected edge** was added, creating a single cycle.

Given the list of \`n\` edges \`edges\` where \`edges[i] = [u, v]\`, return the edge that can be removed so the remaining graph is a valid tree. If multiple edges belong to the cycle, return the one that appears **last** in \`edges\`.`,
    examples: [
      {
        input: "edges = [[1, 2], [1, 3], [2, 3]]",
        output: "[2, 3]",
        explanation:
          "All three edges form a triangle cycle 1-2-3-1. Edge [2, 3] appears last in the input and closes the cycle, so return [2, 3].",
      },
      {
        input: "edges = [[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]",
        output: "[1, 4]",
        explanation:
          "Nodes 1-2-3-4 form a cycle, while [1, 5] is a leaf edge. The last edge in the cycle is [1, 4].",
      },
    ],
  },

  "operations-to-make-network-connected": {
    statement: `There are \`n\` computers numbered \`0\` to \`n - 1\` connected by undirected cables listed in \`connections\`, where \`connections[i] = [a, b]\` joins computer \`a\` and computer \`b\`.

In one operation, you may unplug any **existing cable** between two already-connected computers and use it to connect any pair of disconnected computers.

Return the **minimum number of operations** needed to make all \`n\` computers connected into one network, or \`-1\` if there are not enough cables to do so.`,
    examples: [
      {
        input: "n = 4, connections = [[0, 1], [0, 2], [1, 2]]",
        output: "1",
        explanation:
          "Computers {0, 1, 2} form a triangle with one spare cable (e.g., [1, 2]), while computer 3 is isolated. Moving 1 cable to connect computer 3 connects the entire network.",
      },
      {
        input: "n = 6, connections = [[0, 1], [0, 2], [0, 3], [1, 2]]",
        output: "-1",
        explanation:
          "Connecting 6 computers requires at least n - 1 = 5 cables, but only 4 cables exist in total, so it is impossible.",
      },
    ],
  },

  "satisfiability-of-equality-equations": {
    statement: `You are given an array of 4-character strings \`equations\`, where each equation is either \`"x==y"\` or \`"x!=y"\` and \`x\`, \`y\` are lowercase English letters representing integer variables.

Return \`true\` if it is possible to assign integers to all variables so that **every** equation holds simultaneously, or \`false\` if there is a contradiction.`,
    examples: [
      {
        input: 'equations = ["a==b", "b!=a"]',
        output: "false",
        explanation:
          "The first equation requires a and b to have the same value, which directly contradicts b != a.",
      },
      {
        input: 'equations = ["b==a", "a==b"]',
        output: "true",
        explanation:
          "Assigning a = 1 and b = 1 satisfies both equations without conflict.",
      },
    ],
  },

  "shortest-path-in-binary-matrix": {
    statement: `Given an \`n x n\` binary \`grid\` where \`0\` is an **open** cell and \`1\` is a **blocked** cell, return the length (in **number of cells visited**, inclusive of start and end) of the shortest clear path from \`(0, 0)\` to \`(n - 1, n - 1)\`.

You may move in **8 directions** (horizontal, vertical, and diagonal) between \`0\` cells. Return \`-1\` if no clear path exists (including when the start or end cell is \`1\`).`,
    examples: [
      {
        input: "grid = [[0, 1], [1, 0]]",
        output: "2",
        explanation:
          "Move diagonally in one step from (0, 0) to (1, 1). The path visits 2 cells total.",
      },
      {
        input: "grid = [[0, 0, 0], [1, 1, 0], [1, 1, 0]]",
        output: "4",
        explanation:
          "The shortest clear path is (0,0) -> (0,1) -> (1,2) -> (2,2), visiting 4 cells.",
      },
    ],
  },

  "zero-one-matrix": {
    statement: `Given an \`m x n\` binary matrix \`mat\` containing at least one \`0\`, return a matrix of the same dimensions where each cell \`(r, c)\` holds the **shortest 4-directional distance** (up, down, left, right) from \`(r, c)\` to the nearest \`0\`.

Any cell that is already \`0\` has distance \`0\`.`,
    examples: [
      {
        input: "mat = [[0, 0, 0], [0, 1, 0], [1, 1, 1]]",
        output: "[[0, 0, 0], [0, 1, 0], [1, 2, 1]]",
        explanation:
          "Cells (1,1), (2,0), and (2,2) are directly adjacent to a 0 (distance 1), while (2,1) must take 2 steps to reach its nearest 0 at (1,0), (1,2), or (0,1).",
      },
      {
        input: "mat = [[0, 0], [0, 0]]",
        output: "[[0, 0], [0, 0]]",
        explanation:
          "Every cell is already 0, so every cell has distance 0.",
      },
    ],
  },

  "surrounded-regions": {
    statement: `Given an \`m x n\` grid \`board\` containing \`'X'\` and \`'O'\`, **capture** all regions of 4-directionally connected \`'O'\` cells that are **completely surrounded** by \`'X'\` by flipping them to \`'X'\`.

Any \`'O'\` cell located on the **border** of the board—or 4-directionally connected to a border \`'O'\`—is **not** surrounded and must remain \`'O'\`. Return the updated board.`,
    examples: [
      {
        input:
          'board = [["X","X","X","X"],["X","O","O","X"],["X","X","O","X"],["X","O","X","X"]]',
        output:
          '[["X","X","X","X"],["X","X","X","X"],["X","X","X","X"],["X","O","X","X"]]',
        explanation:
          "The three interior 'O's at (1,1), (1,2), and (2,2) do not connect to any border, so they flip to 'X'. The 'O' at (3,1) sits on the bottom border, so it stays 'O'.",
      },
      {
        input: 'board = [["O"]]',
        output: '[["O"]]',
        explanation:
          "The single cell is on the border of the 1x1 board, so it cannot be captured and stays 'O'.",
      },
    ],
  },

  "is-graph-bipartite": {
    statement: `Given an undirected graph represented as an adjacency list \`graph\` (where \`graph[u]\` lists all neighbors of node \`u\`), return \`true\` if the graph is **bipartite**, and \`false\` otherwise.

A graph is **bipartite** if you can color every node with one of **2 colors** (partitioning nodes into two independent sets \`A\` and \`B\`) such that every edge connects two nodes of **different colors**. Note that the graph may have multiple disconnected components.`,
    examples: [
      {
        input: "graph = [[1, 3], [0, 2], [1, 3], [0, 2]]",
        output: "true",
        explanation:
          "Assign nodes {0, 2} to set A and {1, 3} to set B. Every edge connects a node in A to a node in B, so the graph is bipartite.",
      },
      {
        input: "graph = [[1, 2, 3], [0, 2], [0, 1, 3], [0, 2]]",
        output: "false",
        explanation:
          "Nodes 0, 1, and 2 are all mutually connected (an odd cycle of length 3), making a valid 2-coloring impossible.",
      },
    ],
  },

  "open-the-lock": {
    statement: `A lock has 4 circular wheels, each displaying digits \`'0'\` through \`'9'\`, starting at \`"0000"\`.

In **one move**, you may turn any single wheel one slot forward or backward (\`'9'\` wraps around to \`'0'\` and \`'0'\` wraps around to \`'9'\`). You are given a list of forbidden codes \`deadends\`—if the lock ever enters a deadend state, it freezes permanently.

Return the **minimum number of moves** to reach \`target\` from \`"0000"\` without entering any deadend, or \`-1\` if impossible.`,
    examples: [
      {
        input:
          'deadends = ["0201","0101","0102","1212","2002"], target = "0202"',
        output: "6",
        explanation:
          'One shortest valid sequence is "0000" -> "1000" -> "1100" -> "1200" -> "1201" -> "1202" -> "0202", taking 6 moves while avoiding all deadends.',
      },
      {
        input: 'deadends = ["8888"], target = "0009"',
        output: "1",
        explanation:
          'Rotate the 4th wheel backwards once (wrapping 0 -> 9) to go directly from "0000" to "0009" in 1 move.',
      },
    ],
  },

  "network-delay-time": {
    statement: `You have a network of \`n\` nodes labeled \`1..n\` and a list of **directed** weighted travel times \`times\`, where \`times[i] = [u, v, w]\` means a signal takes \`w\` time units to travel from node \`u\` to node \`v\`.

A signal is sent from starting node \`k\`. Return the **minimum time** until **all \`n\` nodes** have received the signal (i.e., the longest shortest-path time from \`k\`), or \`-1\` if at least one node is unreachable.`,
    examples: [
      {
        input: "times = [[2, 1, 1], [2, 3, 1], [3, 4, 1]], n = 4, k = 2",
        output: "2",
        explanation:
          "From node 2: node 1 receives the signal at t=1, node 3 at t=1, and node 4 via 2->3->4 at t=2. All 4 nodes are reached by time 2.",
      },
      {
        input: "times = [[1, 2, 1]], n = 2, k = 2",
        output: "-1",
        explanation:
          "The edge is directed from 1 to 2, so starting at node 2 can never reach node 1.",
      },
    ],
  },

  "cheapest-flights-within-k-stops": {
    statement: `There are \`n\` cities numbered \`0..n - 1\` connected by directed flights listed in \`flights\`, where \`flights[i] = [from, to, price]\`.

Given \`src\`, \`dst\`, and \`k\`, return the **cheapest total price** to fly from \`src\` to \`dst\` using **at most \`k\` intermediate stops** (that is, at most \`k + 1\` flight segments). Return \`-1\` if no such route exists.`,
    examples: [
      {
        input:
          "n = 4, flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], src = 0, dst = 3, k = 1",
        output: "700",
        explanation:
          "The route 0 -> 1 -> 3 uses 1 stop and costs 100 + 600 = 700. Although 0 -> 1 -> 2 -> 3 costs only 400, it uses 2 stops, exceeding k = 1.",
      },
      {
        input:
          "n = 3, flights = [[0,1,100],[1,2,100],[0,2,500]], src = 0, dst = 2, k = 0",
        output: "500",
        explanation:
          "With k = 0 stops allowed, only a direct flight is valid: 0 -> 2 costs 500.",
      },
    ],
  },

  "path-with-minimum-effort": {
    statement: `You are given an \`m x n\` 2D grid \`heights\` where \`heights[r][c]\` is the elevation of cell \`(r, c)\`.

Starting at top-left \`(0, 0)\`, you want to travel to bottom-right \`(m - 1, n - 1)\` by moving **4-directionally** (up, down, left, or right). The **effort** of a route is the **maximum absolute height difference** \`|heights[r1][c1] - heights[r2][c2]|\` between any two consecutive cells along that route.

Return the **minimum effort** required to complete the journey.`,
    examples: [
      {
        input: "heights = [[1, 2, 2], [3, 8, 2], [5, 3, 5]]",
        output: "2",
        explanation:
          "The route 1 -> 3 -> 5 -> 3 -> 5 has consecutive differences [2, 2, 2, 2], so its max effort is 2—better than 1 -> 2 -> 2 -> 2 -> 5 which has a jump of 3 at the end.",
      },
      {
        input: "heights = [[1, 2, 3], [3, 8, 4], [5, 3, 5]]",
        output: "1",
        explanation:
          "The route 1 -> 2 -> 3 -> 4 -> 5 steps by 1 at every move, giving a minimum effort of 1.",
      },
    ],
  },

  "min-cost-to-connect-all-points": {
    statement: `You are given an array \`points\` representing 2D coordinates \`points[i] = [xi, yi]\`.

The cost to connect two points \`(x1, y1)\` and \`(x2, y2)\` is their **Manhattan distance**: \`|x1 - x2| + |y1 - y2|\`.

Return the **minimum total cost** to connect all points so that there is a path between every pair of points.`,
    examples: [
      {
        input: "points = [[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]",
        output: "20",
        explanation:
          "Connecting (0,0)-(2,2) [cost 4], (2,2)-(5,2) [cost 3], (5,2)-(7,0) [cost 4], and (2,2)-(3,10) [cost 9] connects all 5 points with minimum total cost 4 + 3 + 4 + 9 = 20.",
      },
      {
        input: "points = [[3, 12], [-2, 5], [-4, 1]]",
        output: "18",
        explanation:
          "Connect (3,12) to (-2,5) for |3-(-2)| + |12-5| = 12, and (-2,5) to (-4,1) for 2 + 4 = 6. Total minimum cost = 18.",
      },
    ],
  },

  "word-ladder": {
    statement: `Given two words \`beginWord\` and \`endWord\` of equal length, and a dictionary \`wordList\`, find the **shortest transformation sequence** from \`beginWord\` to \`endWord\` such that:
- Only **one letter** is changed at each step.
- Every transformed word (including \`endWord\`) must exist in \`wordList\` (\`beginWord\` does not need to be in \`wordList\`).

Return the **number of words** in the shortest sequence (counting both \`beginWord\` and \`endWord\`), or \`0\` if no valid transformation exists.`,
    examples: [
      {
        input:
          'beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log","cog"]',
        output: "5",
        explanation:
          'One shortest sequence is "hit" -> "hot" -> "dot" -> "dog" -> "cog", which contains 5 words.',
      },
      {
        input:
          'beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log"]',
        output: "0",
        explanation:
          '"cog" is not in wordList, so no valid transformation can end at "cog".',
      },
    ],
  },

  "swim-in-rising-water": {
    statement: `You are given an \`n x n\` integer matrix \`grid\` where \`grid[r][c]\` is the elevation of cell \`(r, c)\`.

Rain raises the water level to depth \`t\` at time \`t\`. You can swim instantly between any two 4-directionally adjacent cells as long as **both cells have elevation \`<= t\`**.

Starting at \`(0, 0)\`, return the **least time \`t\`** at which you can reach \`(n - 1, n - 1)\`.`,
    examples: [
      {
        input: "grid = [[0, 2], [1, 3]]",
        output: "3",
        explanation:
          "Because the destination (1, 1) has elevation 3, you must wait until t = 3. At t = 3, every cell on (0,0) -> (1,0) -> (1,1) has elevation <= 3.",
      },
      {
        input: "grid = [[0, 1, 2], [5, 4, 3], [6, 7, 8]]",
        output: "8",
        explanation:
          "Following the snake path 0 -> 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> 8 only requires cells up to elevation 8, so the least time is 8.",
      },
    ],
  },
};
