import type { ClarificationMap } from "./types";

export const CLARIFICATIONS_PART_4: ClarificationMap = {
  "fibonacci-number": {
    statement:
      "The **Fibonacci sequence** is defined as `F(0) = 0`, `F(1) = 1`, and `F(n) = F(n - 1) + F(n - 2)` for every `n >= 2`.\n\nGiven an integer `n`, compute and return `F(n)`.",
    examples: [
      {
        input: "n = 2",
        output: "1",
        explanation: "`F(2) = F(1) + F(0) = 1 + 0 = 1`.",
      },
      {
        input: "n = 4",
        output: "3",
        explanation:
          "`F(0)=0, F(1)=1, F(2)=1, F(3)=2, F(4) = F(3) + F(2) = 2 + 1 = 3`.",
      },
    ],
  },
  "climbing-stairs": {
    statement:
      "You are climbing a staircase with `n` steps. Each time you move, you can climb either **`1` step or `2` steps**.\n\nReturn the number of **distinct ways** (ordered sequences of 1s and 2s) to reach the top.",
    examples: [
      {
        input: "n = 2",
        output: "2",
        explanation: "Two distinct ways: `1 + 1` or `2`.",
      },
      {
        input: "n = 3",
        output: "3",
        explanation: "Three distinct ways: `1 + 1 + 1`, `1 + 2`, or `2 + 1`.",
      },
    ],
  },
  "nth-tribonacci-number": {
    statement:
      "The **Tribonacci sequence** is defined as `T(0) = 0`, `T(1) = 1`, `T(2) = 1`, and `T(k) = T(k - 1) + T(k - 2) + T(k - 3)` for every `k >= 3`.\n\nGiven `n`, return `T(n)`.",
    examples: [
      {
        input: "n = 4",
        output: "4",
        explanation:
          "`T(3) = 0 + 1 + 1 = 2`, then `T(4) = T(3) + T(2) + T(1) = 2 + 1 + 1 = 4`.",
      },
      {
        input: "n = 25",
        output: "1389537",
        explanation:
          "Iteratively summing the previous three Tribonacci numbers up to index `25` yields `1389537`.",
      },
    ],
  },
  "min-cost-climbing-stairs": {
    statement:
      "You are given an integer array `cost` where `cost[i]` is the fee paid when stepping on stair `i`. Once you pay `cost[i]`, you can advance either **`1` or `2` steps**.\n\n- You may start for free at either **index `0` or index `1`**.\n- The **top of the floor** is one position **past the last index** (`index == cost.length`).\n\nReturn the **minimum total cost** to reach the top.",
    examples: [
      {
        input: "cost = [10, 15, 20]",
        output: "15",
        explanation:
          "Start at index `1`, pay `15`, and take `2` steps directly past index `2` to the top → total cost `15`.",
      },
      {
        input: "cost = [1, 100, 1, 1, 1, 100, 1, 1, 100, 1]",
        output: "6",
        explanation:
          "Step on indices `0 -> 2 -> 4 -> 6 -> 7 -> 9` (skipping all three `100`s) for a total cost of `1+1+1+1+1+1 = 6`.",
      },
    ],
  },
  "house-robber": {
    statement:
      "You are given an integer array `nums` where `nums[i]` is the amount of cash stashed in house `i` along a straight street.\n\n- Security alarms trigger if you rob **two adjacent houses** (`i` and `i + 1`).\n\nReturn the **maximum total cash** you can rob without alerting the police.",
    examples: [
      {
        input: "nums = [1, 2, 3, 1]",
        output: "4",
        explanation: "Rob house `0` (`1`) and house `2` (`3`) for `1 + 3 = 4`.",
      },
      {
        input: "nums = [2, 7, 9, 3, 1]",
        output: "12",
        explanation:
          "Rob houses `0` (`2`), `2` (`9`), and `4` (`1`) → `2 + 9 + 1 = 12`.",
      },
    ],
  },
  "house-robber-ii": {
    statement:
      "Same rules as House Robber (no two adjacent houses may both be robbed), except all houses are arranged in a **circle** — meaning the **first house (`0`) and the last house (`n - 1`) are also adjacent** and cannot both be robbed.\n\nReturn the **maximum total cash** you can rob.",
    examples: [
      {
        input: "nums = [2, 3, 2]",
        output: "3",
        explanation:
          "Houses `0` and `2` are adjacent in the circle, so you cannot rob both `2`s. Robbing house `1` (`3`) is optimal.",
      },
      {
        input: "nums = [1, 2, 3, 1]",
        output: "4",
        explanation:
          "Robbing house `0` (`1`) and house `2` (`3`) avoids touching house `3` and gives `1 + 3 = 4`.",
      },
    ],
  },
  "coin-change": {
    statement:
      "You are given an integer array `coins` representing distinct coin denominations (with an **infinite supply** of each coin) and a target integer `amount`.\n\nReturn the **fewest number of coins** needed to sum to `amount`.\n\n- If `amount == 0`, return `0`.\n- If no combination of coins can sum to `amount`, return `-1`.",
    examples: [
      {
        input: "coins = [1, 2, 5], amount = 11",
        output: "3",
        explanation: "`5 + 5 + 1 = 11` uses just `3` coins (no 1-coin or 2-coin solution exists).",
      },
      {
        input: "coins = [2], amount = 3",
        output: "-1",
        explanation: "Any sum of `2`s is even, so odd amount `3` is impossible → `-1`.",
      },
    ],
  },
  "coin-change-ii": {
    statement:
      "You are given an integer `amount` and an array of distinct `coins` denominations (infinite supply of each coin).\n\nReturn the number of **distinct combinations** of coins that sum to `amount`.\n\n- **Order does not matter**: `[1, 2]` and `[2, 1]` count as the **same** combination.\n- If `amount == 0`, there is `1` way (pick zero coins). If no combination works, return `0`.",
    examples: [
      {
        input: "amount = 5, coins = [1, 2, 5]",
        output: "4",
        explanation:
          "Four unique combinations sum to `5`: `5`, `2+2+1`, `2+1+1+1`, and `1+1+1+1+1`.",
      },
      {
        input: "amount = 3, coins = [2]",
        output: "0",
        explanation: "You cannot form `3` using only `2`-value coins, so return `0`.",
      },
    ],
  },
  "longest-increasing-subsequence": {
    statement:
      "Given an integer array `nums`, return the length of the **longest strictly increasing subsequence**.\n\n- A **subsequence** deletes zero or more elements without changing the order of remaining elements (elements do not need to be adjacent).\n- **Strictly increasing** means every chosen element is strictly greater (`<`) than the previous chosen element (equal values like `3, 3` do not count).",
    examples: [
      {
        input: "nums = [10, 9, 2, 5, 3, 7, 101, 18]",
        output: "4",
        explanation:
          "One longest strictly increasing subsequence is `[2, 3, 7, 101]` (or `[2, 3, 7, 18]`), which has length `4`.",
      },
      {
        input: "nums = [0, 1, 0, 3, 2, 3]",
        output: "4",
        explanation:
          "The subsequence `[0, 1, 2, 3]` (indices 0, 1, 4, 5) is strictly increasing with length `4`.",
      },
    ],
  },
  "word-break": {
    statement:
      "Given a string `s` and an array of dictionary words `wordDict`, return `true` if `s` can be split into a space-separated sequence of **one or more dictionary words**.\n\n- The same word in `wordDict` may be **reused multiple times** in the segmentation.",
    examples: [
      {
        input: 's = "leetcode", wordDict = ["leet", "code"]',
        output: "true",
        explanation: '`"leetcode"` segments cleanly as `"leet" + "code"`.',
      },
      {
        input: 's = "catsandog", wordDict = ["cats","dog","sand","and","cat"]',
        output: "false",
        explanation:
          'Trying `"cats" + "and"` leaves `"og"`, and `"cat" + "sand"` also leaves `"og"`, which is not in `wordDict`.',
      },
    ],
  },
  "partition-equal-subset-sum": {
    statement:
      "Given an array of **positive integers** `nums`, return `true` if you can partition all elements into **two subsets** such that the sum of elements in both subsets is **equal**, or `false` otherwise.\n\n- Every element must belong to exactly one of the two subsets (so each subset must sum to `totalSum / 2`).",
    examples: [
      {
        input: "nums = [1, 5, 11, 5]",
        output: "true",
        explanation:
          "Total sum is `22`. Partitioning into `[1, 5, 5]` (sum `11`) and `[11]` (sum `11`) succeeds.",
      },
      {
        input: "nums = [1, 2, 3, 5]",
        output: "false",
        explanation:
          "Total sum is `11` (odd), so it is impossible to split integers into two equal halves.",
      },
    ],
  },
  "unique-paths": {
    statement:
      "A robot starts at the top-left corner `(0, 0)` of an `m x n` grid (`m` rows, `n` columns) and wants to reach the bottom-right corner `(m - 1, n - 1)`.\n\n- At each step, the robot can only move either **down** or **right**.\n\nReturn the total number of **unique paths** to reach the bottom-right corner.",
    examples: [
      {
        input: "m = 3, n = 7",
        output: "28",
        explanation:
          "Every path takes `2` down moves and `6` right moves in some order: `C(8, 2) = 28` distinct paths.",
      },
      {
        input: "m = 3, n = 2",
        output: "3",
        explanation:
          "Three paths exist: `Right -> Down -> Down`, `Down -> Down -> Right`, and `Down -> Right -> Down`.",
      },
    ],
  },
  "assign-cookies": {
    statement:
      "You are distributing cookies to children. Child `i` has minimum greed factor `g[i]`, and cookie `j` has size `s[j]`.\n\n- Child `i` is content if assigned a cookie with `s[j] >= g[i]`.\n- Each child can receive **at most one cookie**, and each cookie can be given to **at most one child**.\n\nReturn the **maximum number of content children**.",
    examples: [
      {
        input: "g = [1, 2, 3], s = [1, 1]",
        output: "1",
        explanation:
          "Both cookies have size `1`, which can only satisfy the child with greed `1`. Neither cookie satisfies greed `2` or `3` → `1`.",
      },
      {
        input: "g = [1, 2], s = [1, 2, 3]",
        output: "2",
        explanation:
          "Give size `1` to child `0` (greed `1`) and size `2` to child `1` (greed `2`) → both `2` children are content.",
      },
    ],
  },
  "lemonade-change": {
    statement:
      "At a lemonade stand, each lemonade costs `$5`. Customers stand in a queue and buy one lemonade each, paying with a `$5`, `$10`, or `$20` bill (`bills[i]`).\n\n- You start with **`$0` in change**.\n- You must hand each customer exact change immediately using bills you have already collected (`$5` change for `$10`, `$15` change for `$20`).\n\nReturn `true` if you can serve every customer in order, or `false` otherwise.",
    examples: [
      {
        input: "bills = [5, 5, 5, 10, 20]",
        output: "true",
        explanation:
          "Collect three `$5`s → customer 4 (`$10`) gets one `$5` (leaving two `$5`s + one `$10`) → customer 5 (`$20`) gets `$10 + $5` exact change.",
      },
      {
        input: "bills = [5, 5, 10, 10, 20]",
        output: "false",
        explanation:
          "After two `$5`s and two `$10`s, you hold zero `$5`s and two `$10`s — you cannot make `$15` change for the `$20` bill.",
      },
    ],
  },
  "can-place-flowers": {
    statement:
      "You have a long `flowerbed` represented as an array of `0`s (empty plot) and `1`s (already planted). Flowers **cannot be planted in adjacent plots** (left and right neighbors must both be `0` or out of bounds).\n\nGiven an integer `n`, return `true` if **`n` new flowers** can be planted without breaking the no-adjacent rule, or `false` otherwise.",
    examples: [
      {
        input: "flowerbed = [1, 0, 0, 0, 1], n = 1",
        output: "true",
        explanation:
          "Index `2` has empty neighbors at indices `1` and `3`, so `1` flower fits at index `2`.",
      },
      {
        input: "flowerbed = [1, 0, 0, 0, 1], n = 2",
        output: "false",
        explanation:
          "At most `1` flower can be planted at index `2`, so planting `2` new flowers is impossible.",
      },
    ],
  },
  "best-time-to-buy-and-sell-stock-ii": {
    statement:
      "You are given an integer array `prices` where `prices[i]` is a stock's price on day `i`.\n\n- On each day, you may buy and/or sell the stock, and you may complete **as many transactions as you like**.\n- However, you can hold **at most one share** at any time (you may sell and re-buy on the same day).\n\nReturn the **maximum total profit** you can achieve.",
    examples: [
      {
        input: "prices = [7, 1, 5, 3, 6, 4]",
        output: "7",
        explanation:
          "Buy at `1` and sell at `5` (profit `4`), then buy at `3` and sell at `6` (profit `3`) → total profit `4 + 3 = 7`.",
      },
      {
        input: "prices = [1, 2, 3, 4, 5]",
        output: "4",
        explanation:
          "Buy on day `0` at `1` and sell on day `4` at `5` (same as capturing every `+1` daily rise) → profit `4`.",
      },
    ],
  },
  "maximum-subarray": {
    statement:
      "Given an integer array `nums` (which may contain negative numbers), find the **non-empty contiguous subarray** with the **largest sum**, and return that sum.\n\n- Remember: the subarray must contain **at least one element** (so if all numbers are negative, return the least negative single element).",
    examples: [
      {
        input: "nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]",
        output: "6",
        explanation:
          "The contiguous subarray `[4, -1, 2, 1]` (indices 3–6) has the maximum possible sum `4 - 1 + 2 + 1 = 6`.",
      },
      {
        input: "nums = [5, 4, -1, 7, 8]",
        output: "23",
        explanation:
          "The entire array sums to `5 + 4 - 1 + 7 + 8 = 23`, which beats any shorter subarray.",
      },
    ],
  },
  "jump-game": {
    statement:
      "You are given an array of non-negative integers `nums`. Starting at index `0`, each element `nums[i]` represents the **maximum jump length** you can make forward from index `i` (you may jump anywhere from `1` up to `nums[i]` steps).\n\nReturn `true` if you can reach the **last index (`nums.length - 1`)**, or `false` otherwise.",
    examples: [
      {
        input: "nums = [2, 3, 1, 1, 4]",
        output: "true",
        explanation:
          "Jump `1` step from index `0` to index `1`, then `3` steps from index `1` directly to the last index `4`.",
      },
      {
        input: "nums = [3, 2, 1, 0, 4]",
        output: "false",
        explanation:
          "Every path gets trapped at index `3` where `nums[3] = 0`, making it impossible to reach index `4`.",
      },
    ],
  },
  "jump-game-ii": {
    statement:
      "You are given a 0-indexed array of non-negative integers `nums` where `nums[i]` is the maximum forward jump length from index `i`.\n\n- It is guaranteed that you can always reach the last index (`nums.length - 1`).\n\nReturn the **minimum number of jumps** needed to reach `nums.length - 1` starting from index `0`.",
    examples: [
      {
        input: "nums = [2, 3, 1, 1, 4]",
        output: "2",
        explanation:
          "Jump `1` step from index `0` to `1`, then `3` steps from index `1` to `4` → `2` jumps total.",
      },
      {
        input: "nums = [2, 3, 0, 1, 4]",
        output: "2",
        explanation:
          "Jump from index `0` to `1` (`nums[1] = 3`), then jump directly over the `0` to index `4` → `2` jumps.",
      },
    ],
  },
  "gas-station": {
    statement:
      "There are `n` gas stations along a circular route (`0..n-1`). At station `i` you can refuel `gas[i]` units, and driving to station `(i + 1) % n` consumes `cost[i]` units.\n\nYou begin with an **empty tank** at one station of your choice. Return the **0-based starting station index** that lets you travel all the way around the circle clockwise without your fuel ever dropping below `0`, or `-1` if impossible.\n\n- If a solution exists, it is guaranteed to be unique.",
    examples: [
      {
        input: "gas = [1,2,3,4,5], cost = [3,4,5,1,2]",
        output: "3",
        explanation:
          "Start at index `3`: tank goes `0+4-1=3` (to 4) → `3+5-2=6` (to 0) → `6+1-3=4` (to 1) → `4+2-4=2` (to 2) → `2+3-5=0` (back to 3).",
      },
      {
        input: "gas = [2,3,4], cost = [3,4,3]",
        output: "-1",
        explanation:
          "Total gas is `9` while total cost is `10`, so completing a full circle is impossible from any start.",
      },
    ],
  },
  "merge-intervals": {
    statement:
      "Given an array of `intervals` where `intervals[i] = [start_i, end_i]`, merge all **overlapping intervals** and return an array of the non-overlapping intervals sorted by start time.\n\n- Intervals that touch at an endpoint (such as `[1, 4]` and `[4, 5]`) **are considered overlapping** and should be merged into `[1, 5]`.",
    examples: [
      {
        input: "intervals = [[1,3],[2,6],[8,10],[15,18]]",
        output: "[[1,6],[8,10],[15,18]]",
        explanation:
          "`[1, 3]` and `[2, 6]` overlap (`2 <= 3`) and merge into `[1, 6]`; `[8, 10]` and `[15, 18]` remain separate.",
      },
      {
        input: "intervals = [[1,4],[4,5]]",
        output: "[[1,5]]",
        explanation:
          "Touching endpoints at `4` overlap, so `[1, 4]` and `[4, 5]` merge into `[1, 5]`.",
      },
    ],
  },
  "insert-interval": {
    statement:
      "You are given an array of **non-overlapping** `intervals` already sorted in ascending order by `start_i`, and a `newInterval = [start, end]`.\n\nInsert `newInterval` into `intervals` so the result remains sorted by start time and has **no overlapping intervals** (merging any intervals that overlap with `newInterval`), and return the updated array.",
    examples: [
      {
        input: "intervals = [[1,3],[6,9]], newInterval = [2,5]",
        output: "[[1,5],[6,9]]",
        explanation:
          "`[2, 5]` overlaps with `[1, 3]`, merging them into `[1, 5]`, while `[6, 9]` stays separate.",
      },
      {
        input: "intervals = [[1,2],[3,5],[6,7],[8,10],[12,16]], newInterval = [4,8]",
        output: "[[1,2],[3,10],[12,16]]",
        explanation:
          "`[4, 8]` overlaps with `[3, 5]`, `[6, 7]`, and `[8, 10]`, merging all four into `[3, 10]`.",
      },
    ],
  },
  "non-overlapping-intervals": {
    statement:
      "Given an array of `intervals` where `intervals[i] = [start_i, end_i]`, return the **minimum number of intervals you need to remove** so that the remaining intervals do **not** overlap.\n\n- Note: intervals that only touch at an endpoint (like `[1, 2]` and `[2, 3]`) are **non-overlapping** and do NOT need to be removed.",
    examples: [
      {
        input: "intervals = [[1,2],[2,3],[3,4],[1,3]]",
        output: "1",
        explanation:
          "Removing `[1, 3]` leaves `[[1, 2], [2, 3], [3, 4]]`, which are completely non-overlapping → `1` removal.",
      },
      {
        input: "intervals = [[1,2],[1,2],[1,2]]",
        output: "2",
        explanation:
          "Three identical `[1, 2]` intervals all overlap each other, so you must remove `2` of them to leave `1`.",
      },
    ],
  },
};
