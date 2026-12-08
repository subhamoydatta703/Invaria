import type {
  Difficulty,
  DriverMeta,
  ExampleItem,
  HintItem,
  StarterCodeMap,
  TestCase,
} from "../src/types/dsa";

export interface ProblemSeed {
  slug: string;
  patternSlug: string;
  leetcodeNumber: number;
  leetcodeUrl: string;
  title: string;
  difficulty: Difficulty;
  orderInPattern: number;
  twinProblemSlug: string;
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

export const PROBLEMS_PART_1: ProblemSeed[] = [
  // ==================== 1. TWO POINTERS ====================
  {
    slug: "valid-palindrome",
    patternSlug: "two-pointers",
    leetcodeNumber: 125,
    leetcodeUrl: "https://leetcode.com/problems/valid-palindrome/",
    title: "Valid Palindrome",
    difficulty: "Easy",
    orderInPattern: 1,
    twinProblemSlug: "two-sum-ii-sorted",
    statementMd: `Given a string \`s\`, determine whether it reads the same forward and backward after converting all uppercase letters to lowercase and ignoring every non-alphanumeric character.

Return \`true\` if the filtered string is a palindrome, and \`false\` otherwise.`,
    constraints: [
      "1 <= s.length <= 2 * 10^5",
      "s consists only of printable ASCII characters.",
    ],
    examples: [
      {
        input: 's = "A man, a plan, a canal: Panama"',
        output: "true",
        explanation: 'After filtering non-alphanumerics and lowercasing, "amanaplanacanalpanama" is a palindrome.',
      },
      {
        input: 's = "race a car"',
        output: "false",
        explanation: '"raceacar" does not read the same in reverse.',
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "You don't need to build a reversed copy of the string. Can you compare characters from both ends moving inward?",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "Keep `left` at 0 and `right` at `s.length() - 1`. Before comparing, advance `left` past any non-alphanumeric character and retreat `right` past any non-alphanumeric character.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "While `left < right`: skip non-alphanumerics on both sides, compare `toLowerCase(s[left])` with `toLowerCase(s[right])`. If they differ, return `false`. Otherwise move both inward. Return `true` when pointers cross.",
      },
    ],
    starterCode: {
      java: `class Solution {
    public boolean isPalindrome(String s) {
        // Write your solution here
        return false;
    }
}`,
      typescript: `export function isPalindrome(s: string): boolean {
  // Write your solution here
  return false;
}`,
      python: `def is_palindrome(s: str) -> bool:
    # Write your solution here
    return False`,
    },
    testCases: [
      { id: "t1", label: "Classic phrase", args: ["A man, a plan, a canal: Panama"], expected: true },
      { id: "t2", label: "Not a palindrome", args: ["race a car"], expected: false },
      { id: "t3", label: "Only spaces", args: [" "], expected: true },
      { id: "t4", label: "Alphanumeric mismatch", args: ["0P"], expected: false, isHidden: true },
      { id: "t5", label: "Digits & punctuation", args: ["1a2!2a1"], expected: true, isHidden: true },
    ],
    driverMeta: {
      functionName: "isPalindrome",
      pythonFunctionName: "is_palindrome",
      params: [{ name: "s", type: "string" }],
      returnType: "boolean",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    approachSummary: "Converging two pointers skipping non-alphanumeric characters in-place.",
  },
  {
    slug: "two-sum-ii-sorted",
    patternSlug: "two-pointers",
    leetcodeNumber: 167,
    leetcodeUrl: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
    title: "Two Sum II — Sorted Input",
    difficulty: "Medium",
    orderInPattern: 2,
    twinProblemSlug: "container-with-most-water",
    statementMd: `You are given a **1-indexed** integer array \`numbers\` sorted in non-decreasing order and an integer \`target\`.

Find two distinct elements whose sum equals \`target\` and return their **1-based indices** \`[index1, index2]\` where \`1 <= index1 < index2 <= numbers.length\`.

There is guaranteed to be exactly one valid pair. Aim for **O(1)** extra space.`,
    constraints: [
      "2 <= numbers.length <= 3 * 10^4",
      "-1000 <= numbers[i] <= 1000",
      "numbers is sorted in non-decreasing order.",
      "Exactly one valid solution exists.",
    ],
    examples: [
      {
        input: "numbers = [2, 7, 11, 15], target = 9",
        output: "[1, 2]",
        explanation: "2 + 7 = 9, so the 1-based indices are [1, 2].",
      },
      {
        input: "numbers = [2, 3, 4], target = 6",
        output: "[1, 3]",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Because the array is already sorted, a hash map is unnecessary. What does the sum of the smallest and largest remaining elements tell you?",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "If `numbers[left] + numbers[right] > target`, then `numbers[right]` paired with ANY index >= `left` will be too large — so `right` can be safely discarded.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "Start `left = 0`, `right = n - 1`. Compute `sum = numbers[left] + numbers[right]`. If `sum == target`, return `[left + 1, right + 1]`. If `sum < target`, increment `left`; else decrement `right`.",
      },
    ],
    starterCode: {
      java: `class Solution {
    public int[] twoSum(int[] numbers, int target) {
        // Write your solution here
        return new int[]{};
    }
}`,
      typescript: `export function twoSum(numbers: number[], target: number): number[] {
  // Write your solution here
  return [];
}`,
      python: `def two_sum(numbers: list[int], target: int) -> list[int]:
    # Write your solution here
    return []`,
    },
    testCases: [
      { id: "t1", label: "Basic sorted", args: [[2, 7, 11, 15], 9], expected: [1, 2] },
      { id: "t2", label: "Outer pair", args: [[2, 3, 4], 6], expected: [1, 3] },
      { id: "t3", label: "Negative numbers", args: [[-1, 0], -1], expected: [1, 2] },
      { id: "t4", label: "Duplicates", args: [[1, 3, 3, 5, 8], 6], expected: [2, 3], isHidden: true },
      { id: "t5", label: "Mixed negatives", args: [[-5, -2, 0, 3, 9, 12], 7], expected: [2, 5], isHidden: true },
    ],
    driverMeta: {
      functionName: "twoSum",
      pythonFunctionName: "two_sum",
      params: [
        { name: "numbers", type: "int[]" },
        { name: "target", type: "int" },
      ],
      returnType: "int[]",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    approachSummary: "Shrink the search interval from left or right using the monotonicity of the sorted array.",
  },
  {
    slug: "container-with-most-water",
    patternSlug: "two-pointers",
    leetcodeNumber: 11,
    leetcodeUrl: "https://leetcode.com/problems/container-with-most-water/",
    title: "Container With Most Water",
    difficulty: "Medium",
    orderInPattern: 3,
    twinProblemSlug: "two-sum-ii-sorted",
    statementMd: `You are given an integer array \`height\` of length \`n\`, where \`height[i]\` represents the height of a vertical wall placed at x-coordinate \`i\`.

Choose two distinct walls \`i\` and \`j\` (\`i < j\`) to form a container with the x-axis. The amount of water it holds is \`(j - i) * min(height[i], height[j])\`.

Return the **maximum** water area any pair of walls can hold.`,
    constraints: [
      "2 <= height.length <= 10^5",
      "0 <= height[i] <= 10^4",
    ],
    examples: [
      {
        input: "height = [1, 8, 6, 2, 5, 4, 8, 3, 7]",
        output: "49",
        explanation: "Walls at index 1 (height 8) and index 8 (height 7) give width 7 * min(8, 7) = 49.",
      },
      {
        input: "height = [1, 1]",
        output: "1",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Start with the widest possible container (`left = 0`, `right = n - 1`). As width shrinks by 1, what is the only way area could possibly increase?",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "The water height is bottlenecked by `min(height[left], height[right])`. Moving the taller wall inward can NEVER increase the bottleneck height, while width strictly shrinks.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "At each step compute `area = (right - left) * min(height[left], height[right])`, update `best`, and advance whichever pointer has the smaller height until `left >= right`.",
      },
    ],
    starterCode: {
      java: `class Solution {
    public int maxArea(int[] height) {
        // Write your solution here
        return 0;
    }
}`,
      typescript: `export function maxArea(height: number[]): number {
  // Write your solution here
  return 0;
}`,
      python: `def max_area(height: list[int]) -> int:
    # Write your solution here
    return 0`,
    },
    testCases: [
      { id: "t1", label: "Standard example", args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49 },
      { id: "t2", label: "Two walls", args: [[1, 1]], expected: 1 },
      { id: "t3", label: "Strictly increasing", args: [[1, 2, 3, 4, 5]], expected: 6 },
      { id: "t4", label: "Tall inner walls", args: [[1, 2, 100, 100, 2, 1]], expected: 100, isHidden: true },
      { id: "t5", label: "Zeros included", args: [[0, 5, 0, 5, 0]], expected: 10, isHidden: true },
    ],
    driverMeta: {
      functionName: "maxArea",
      pythonFunctionName: "max_area",
      params: [{ name: "height", type: "int[]" }],
      returnType: "int",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    approachSummary: "Start at maximum width and greedily move the shorter boundary inward.",
  },

  // ==================== 2. SLIDING WINDOW ====================
  {
    slug: "best-time-to-buy-and-sell-stock",
    patternSlug: "sliding-window",
    leetcodeNumber: 121,
    leetcodeUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Easy",
    orderInPattern: 1,
    twinProblemSlug: "longest-substring-without-repeating",
    statementMd: `Given an array \`prices\` where \`prices[i]\` is the stock price on day \`i\`, pick one day to buy a share and a **later** day to sell it to maximize your profit.

Return the maximum achievable profit, or \`0\` if no profitable transaction is possible.`,
    constraints: [
      "1 <= prices.length <= 10^5",
      "0 <= prices[i] <= 10^4",
    ],
    examples: [
      {
        input: "prices = [7, 1, 5, 3, 6, 4]",
        output: "5",
        explanation: "Buy on day 1 (price 1) and sell on day 4 (price 6) for profit 5.",
      },
      {
        input: "prices = [7, 6, 4, 3, 1]",
        output: "0",
        explanation: "Prices only decline, so best profit is 0.",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Think of a two-day window `[buyDay, sellDay]`. If `prices[sellDay]` is cheaper than `prices[buyDay]`, should you ever keep the old `buyDay`?",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "As `right` scans forward, maintain `minBuy` (the lowest price seen strictly before `right`). The best profit ending on day `right` is `prices[right] - minBuy`.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "Initialize `minPrice = prices[0]` and `maxProfit = 0`. For each price `p`: update `minPrice = min(minPrice, p)` and `maxProfit = max(maxProfit, p - minPrice)`.",
      },
    ],
    starterCode: {
      java: `class Solution {
    public int maxProfit(int[] prices) {
        // Write your solution here
        return 0;
    }
}`,
      typescript: `export function maxProfit(prices: number[]): number {
  // Write your solution here
  return 0;
}`,
      python: `def max_profit(prices: list[int]) -> int:
    # Write your solution here
    return 0`,
    },
    testCases: [
      { id: "t1", label: "Standard profit", args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
      { id: "t2", label: "Monotonic decline", args: [[7, 6, 4, 3, 1]], expected: 0 },
      { id: "t3", label: "Single day", args: [[5]], expected: 0 },
      { id: "t4", label: "Late spike", args: [[2, 4, 1, 7]], expected: 6, isHidden: true },
      { id: "t5", label: "Flat prices", args: [[3, 3, 3, 3]], expected: 0, isHidden: true },
    ],
    driverMeta: {
      functionName: "maxProfit",
      pythonFunctionName: "max_profit",
      params: [{ name: "prices", type: "int[]" }],
      returnType: "int",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    approachSummary: "Track the running minimum buy price while scanning sell days left-to-right.",
  },
  {
    slug: "longest-substring-without-repeating",
    patternSlug: "sliding-window",
    leetcodeNumber: 3,
    leetcodeUrl: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    orderInPattern: 2,
    twinProblemSlug: "minimum-window-substring",
    statementMd: `Given a string \`s\`, return the length of the **longest contiguous substring** that contains no duplicate characters.`,
    constraints: [
      "0 <= s.length <= 5 * 10^4",
      "s consists of English letters, digits, symbols, and spaces.",
    ],
    examples: [
      {
        input: 's = "abcabcbb"',
        output: "3",
        explanation: 'The longest unique substring is "abc" (length 3).',
      },
      {
        input: 's = "bbbbb"',
        output: "1",
      },
      {
        input: 's = "pwwkew"',
        output: "3",
        explanation: '"wke" has length 3. Note "pwke" is a subsequence, not a substring.',
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Maintain a sliding window `[left, right]` that always contains only unique characters.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "Store either a Set of characters in the current window or a Map from character -> its last seen index. When `s[right]` already exists inside `[left, right - 1]`, advance `left` past the duplicate.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "With `lastIndex` map: for each `right`, if `s[right]` was seen at `idx >= left`, set `left = idx + 1`. Update `lastIndex[s[right]] = right` and `best = max(best, right - left + 1)`.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class Solution {
    public int lengthOfLongestSubstring(String s) {
        // Write your solution here
        return 0;
    }
}`,
      typescript: `export function lengthOfLongestSubstring(s: string): number {
  // Write your solution here
  return 0;
}`,
      python: `def length_of_longest_substring(s: str) -> int:
    # Write your solution here
    return 0`,
    },
    testCases: [
      { id: "t1", label: "Repeating cycle", args: ["abcabcbb"], expected: 3 },
      { id: "t2", label: "All same", args: ["bbbbb"], expected: 1 },
      { id: "t3", label: "Middle duplicate", args: ["pwwkew"], expected: 3 },
      { id: "t4", label: "Empty string", args: [""], expected: 0, isHidden: true },
      { id: "t5", label: "Left never moves backward", args: ["abba"], expected: 2, isHidden: true },
    ],
    driverMeta: {
      functionName: "lengthOfLongestSubstring",
      pythonFunctionName: "length_of_longest_substring",
      params: [{ name: "s", type: "string" }],
      returnType: "int",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(min(n, charset))",
    approachSummary: "Variable-size sliding window jumping `left` past the last occurrence of any repeating character.",
  },
  {
    slug: "minimum-window-substring",
    patternSlug: "sliding-window",
    leetcodeNumber: 76,
    leetcodeUrl: "https://leetcode.com/problems/minimum-window-substring/",
    title: "Minimum Window Substring",
    difficulty: "Hard",
    orderInPattern: 3,
    twinProblemSlug: "longest-substring-without-repeating",
    statementMd: `Given two strings \`s\` and \`t\`, find the **shortest contiguous substring** of \`s\` that contains every character of \`t\` (including multiplicities).

If no such substring exists, return an empty string \`""\`. You may assume the optimal answer is unique when it exists.`,
    constraints: [
      "1 <= s.length, t.length <= 10^5",
      "s and t consist of uppercase and lowercase English letters.",
    ],
    examples: [
      {
        input: 's = "ADOBECODEBANC", t = "ABC"',
        output: '"BANC"',
        explanation: '"BANC" is the shortest window containing A, B, and C.',
      },
      {
        input: 's = "a", t = "aa"',
        output: '""',
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Expand `right` until the window satisfies all character requirements of `t`, then greedily shrink `left` while it stays valid.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "Track `need` (counts in `t`) and `formed` (how many distinct characters currently meet their required count). Checking validity becomes O(1): `formed == required`.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "When adding `s[right]` makes `window[c] == need[c]`, increment `formed`. While `formed == required`, record the shortest `[left, right]`, remove `s[left]`, decrement `formed` if count drops below `need`, and increment `left`.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class Solution {
    public String minWindow(String s, String t) {
        // Write your solution here
        return "";
    }
}`,
      typescript: `export function minWindow(s: string, t: string): string {
  // Write your solution here
  return "";
}`,
      python: `def min_window(s: str, t: str) -> str:
    # Write your solution here
    return ""`,
    },
    testCases: [
      { id: "t1", label: "Classic window", args: ["ADOBECODEBANC", "ABC"], expected: "BANC" },
      { id: "t2", label: "Exact single char", args: ["a", "a"], expected: "a" },
      { id: "t3", label: "Insufficient count", args: ["a", "aa"], expected: "" },
      { id: "t4", label: "Duplicates in t", args: ["aaflslflsldkalskaaa", "aaa"], expected: "aaa", isHidden: true },
      { id: "t5", label: "Window at start", args: ["ab", "a"], expected: "a", isHidden: true },
    ],
    driverMeta: {
      functionName: "minWindow",
      pythonFunctionName: "min_window",
      params: [
        { name: "s", type: "string" },
        { name: "t", type: "string" },
      ],
      returnType: "string",
    },
    timeComplexity: "O(|s| + |t|)",
    spaceComplexity: "O(|t|)",
    approachSummary: "Expand-until-valid, shrink-while-valid sliding window with an O(1) `formed == required` counter.",
  },

  // ==================== 3. HASH MAP & FREQUENCY ====================
  {
    slug: "two-sum",
    patternSlug: "hashmap-frequency",
    leetcodeNumber: 1,
    leetcodeUrl: "https://leetcode.com/problems/two-sum/",
    title: "Two Sum",
    difficulty: "Easy",
    orderInPattern: 1,
    twinProblemSlug: "group-anagrams",
    statementMd: `Given an integer array \`nums\` and an integer \`target\`, return the **0-based indices** of two distinct elements whose sum equals \`target\`.

Exactly one valid pair exists, and you may return the two indices in any order.`,
    constraints: [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i], target <= 10^9",
      "Exactly one valid answer exists.",
    ],
    examples: [
      {
        input: "nums = [2, 7, 11, 15], target = 9",
        output: "[0, 1]",
      },
      {
        input: "nums = [3, 2, 4], target = 6",
        output: "[1, 2]",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Brute force checks every pair in O(n^2). When visiting `nums[i]`, you already know the exact partner value you need: `target - nums[i]`.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "Store previously visited values in a hash map `value -> index`. Look up `target - nums[i]` BEFORE inserting `nums[i]` so you never pair an element with itself.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "Loop `i` from 0 to `n - 1`. Let `need = target - nums[i]`. If `map.containsKey(need)`, return `[map.get(need), i]`. Otherwise `map.put(nums[i], i)`.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Write your solution here
        return new int[]{};
    }
}`,
      typescript: `export function twoSum(nums: number[], target: number): number[] {
  // Write your solution here
  return [];
}`,
      python: `def two_sum(nums: list[int], target: int) -> list[int]:
    # Write your solution here
    return []`,
    },
    testCases: [
      { id: "t1", label: "Standard pair", args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { id: "t2", label: "Unsorted", args: [[3, 2, 4], 6], expected: [1, 2] },
      { id: "t3", label: "Duplicate values", args: [[3, 3], 6], expected: [0, 1] },
      { id: "t4", label: "Negatives", args: [[-3, 4, 3, 90], 0], expected: [0, 2], isHidden: true },
    ],
    driverMeta: {
      functionName: "twoSum",
      pythonFunctionName: "two_sum",
      params: [
        { name: "nums", type: "int[]" },
        { name: "target", type: "int" },
      ],
      returnType: "int[]",
      compareMode: "unordered_int_array",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    approachSummary: "Single-pass complement lookup using a value-to-index hash map.",
  },
  {
    slug: "group-anagrams",
    patternSlug: "hashmap-frequency",
    leetcodeNumber: 49,
    leetcodeUrl: "https://leetcode.com/problems/group-anagrams/",
    title: "Group Anagrams",
    difficulty: "Medium",
    orderInPattern: 2,
    twinProblemSlug: "top-k-frequent-elements",
    statementMd: `Given an array of lowercase strings \`strs\`, partition them into groups such that all strings in the same group are anagrams of each other.

Return the list of groups in any order (and strings within each group in any order).`,
    constraints: [
      "1 <= strs.length <= 10^4",
      "0 <= strs[i].length <= 100",
      "strs[i] consists of lowercase English letters.",
    ],
    examples: [
      {
        input: 'strs = ["eat", "tea", "tan", "ate", "nat", "bat"]',
        output: '[["bat"], ["nat", "tan"], ["ate", "eat", "tea"]]',
      },
      {
        input: 'strs = [""]',
        output: '[[""]]',
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Two strings are anagrams if and only if they produce the exact same canonical signature.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "Use a `Map<String, List<String>>` keyed either by the sorted characters of each word (`O(k log k)`) or by its 26-letter frequency signature (`O(k)`).",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "For each word in `strs`, compute its signature key, append the word to `groups.get(key)`, and finally return all map values as a list of lists.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        // Write your solution here
        return new ArrayList<>();
    }
}`,
      typescript: `export function groupAnagrams(strs: string[]): string[][] {
  // Write your solution here
  return [];
}`,
      python: `def group_anagrams(strs: list[str]) -> list[list[str]]:
    # Write your solution here
    return []`,
    },
    testCases: [
      {
        id: "t1",
        label: "Classic groups",
        args: [["eat", "tea", "tan", "ate", "nat", "bat"]],
        expected: [["bat"], ["nat", "tan"], ["ate", "eat", "tea"]],
      },
      { id: "t2", label: "Single empty string", args: [[""]], expected: [[""]] },
      { id: "t3", label: "Single word", args: [["a"]], expected: [["a"]] },
      {
        id: "t4",
        label: "Duplicate words",
        args: [["ab", "ba", "ab", "c"]],
        expected: [["ab", "ab", "ba"], ["c"]],
        isHidden: true,
      },
    ],
    driverMeta: {
      functionName: "groupAnagrams",
      pythonFunctionName: "group_anagrams",
      params: [{ name: "strs", type: "string[]" }],
      returnType: "string[][]",
      compareMode: "unordered_string_groups",
    },
    timeComplexity: "O(n * k)",
    spaceComplexity: "O(n * k)",
    approachSummary: "Bucket strings in a hash map keyed by their canonical character-count or sorted-letter signature.",
  },
  {
    slug: "top-k-frequent-elements",
    patternSlug: "hashmap-frequency",
    leetcodeNumber: 347,
    leetcodeUrl: "https://leetcode.com/problems/top-k-frequent-elements/",
    title: "Top K Frequent Elements",
    difficulty: "Medium",
    orderInPattern: 3,
    twinProblemSlug: "group-anagrams",
    statementMd: `Given an integer array \`nums\` and an integer \`k\`, return the \`k\` most frequent elements in any order.

Can you beat \`O(n log n)\` time?`,
    constraints: [
      "1 <= nums.length <= 10^5",
      "k is in the range [1, number of unique elements].",
      "The answer is guaranteed to be unique.",
    ],
    examples: [
      {
        input: "nums = [1, 1, 1, 2, 2, 3], k = 2",
        output: "[1, 2]",
      },
      {
        input: "nums = [1], k = 1",
        output: "[1]",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "First count frequencies with a hash map. Notice that any element's frequency is bounded between `1` and `nums.length`.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "You can either keep a min-heap of size `k` (`O(n log k)`) or create frequency buckets `buckets[freq]` of size `n + 1` and walk backwards from `n` down to `1` (`O(n)`).",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "1) Build `freq` map. 2) Put each number `num` into `buckets[freq[num]]`. 3) Iterate `f` from `n` down to `1`, collecting numbers until you have `k` elements.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        // Write your solution here
        return new int[]{};
    }
}`,
      typescript: `export function topKFrequent(nums: number[], k: number): number[] {
  // Write your solution here
  return [];
}`,
      python: `def top_k_frequent(nums: list[int], k: int) -> list[int]:
    # Write your solution here
    return []`,
    },
    testCases: [
      { id: "t1", label: "Top 2", args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2] },
      { id: "t2", label: "Single element", args: [[1], 1], expected: [1] },
      { id: "t3", label: "Negative values", args: [[4, 1, -1, 2, -1, 2, 3], 2], expected: [-1, 2], isHidden: true },
      { id: "t4", label: "All unique", args: [[5, 6, 7], 3], expected: [5, 6, 7], isHidden: true },
    ],
    driverMeta: {
      functionName: "topKFrequent",
      pythonFunctionName: "top_k_frequent",
      params: [
        { name: "nums", type: "int[]" },
        { name: "k", type: "int" },
      ],
      returnType: "int[]",
      compareMode: "unordered_int_array",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    approachSummary: "Count frequencies in a hash map, then bucket-sort by frequency for O(n) extraction.",
  },

  // ==================== 4. MONOTONIC STACK ====================
  {
    slug: "valid-parentheses",
    patternSlug: "monotonic-stack",
    leetcodeNumber: 20,
    leetcodeUrl: "https://leetcode.com/problems/valid-parentheses/",
    title: "Valid Parentheses",
    difficulty: "Easy",
    orderInPattern: 1,
    twinProblemSlug: "daily-temperatures",
    statementMd: `Given a string \`s\` containing only the bracket characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\`, and \`']'\`, determine whether the brackets are properly balanced and nested.

Every opening bracket must be closed by the matching type in reverse order of opening.`,
    constraints: [
      "1 <= s.length <= 10^4",
      "s consists only of '()[]{}'.",
    ],
    examples: [
      { input: 's = "()[]{}"', output: "true" },
      { input: 's = "(]"', output: "false" },
      { input: 's = "([{}])"', output: "true" },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "The most recently opened bracket must be the first one closed (Last-In, First-Out).",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "When you see an opening bracket, push its expected closing bracket onto a stack. When you see a closing bracket, the stack must be non-empty and its top must match.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "Scan each char: push matching closer for `(`, `[`, `{`. For any other char, if stack is empty or `stack.pop() != c`, return `false`. At the end, return `stack.isEmpty()`.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class Solution {
    public boolean isValid(String s) {
        // Write your solution here
        return false;
    }
}`,
      typescript: `export function isValid(s: string): boolean {
  // Write your solution here
  return false;
}`,
      python: `def is_valid(s: str) -> bool:
    # Write your solution here
    return False`,
    },
    testCases: [
      { id: "t1", label: "Sequential pairs", args: ["()[]{}"], expected: true },
      { id: "t2", label: "Type mismatch", args: ["(]"], expected: false },
      { id: "t3", label: "Nested valid", args: ["([{}])"], expected: true },
      { id: "t4", label: "Unclosed opener", args: ["((("], expected: false, isHidden: true },
      { id: "t5", label: "Leading closer", args: ["]()"], expected: false, isHidden: true },
    ],
    driverMeta: {
      functionName: "isValid",
      pythonFunctionName: "is_valid",
      params: [{ name: "s", type: "string" }],
      returnType: "boolean",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    approachSummary: "Push expected closing brackets onto a stack and verify LIFO matching.",
  },
  {
    slug: "daily-temperatures",
    patternSlug: "monotonic-stack",
    leetcodeNumber: 739,
    leetcodeUrl: "https://leetcode.com/problems/daily-temperatures/",
    title: "Daily Temperatures",
    difficulty: "Medium",
    orderInPattern: 2,
    twinProblemSlug: "valid-parentheses",
    statementMd: `Given an array \`temperatures\` representing daily forecasts, return an array \`answer\` where \`answer[i]\` is the number of days you must wait after day \`i\` to experience a **strictly warmer** day.

If no warmer future day exists, set \`answer[i] = 0\`.`,
    constraints: [
      "1 <= temperatures.length <= 10^5",
      "30 <= temperatures[i] <= 100",
    ],
    examples: [
      {
        input: "temperatures = [73, 74, 75, 71, 69, 72, 76, 73]",
        output: "[1, 1, 4, 2, 1, 1, 0, 0]",
      },
      {
        input: "temperatures = [30, 40, 50, 60]",
        output: "[1, 1, 1, 0]",
      },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "This is the classic 'Next Greater Element' problem. Can you keep past days waiting until a warmer day arrives?",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "Maintain a monotonic **decreasing** stack of day indices (their temperatures decrease from bottom to top).",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "For each day `i`, while the stack is non-empty and `temperatures[i] > temperatures[stack.peek()]`, pop `prev` and set `ans[prev] = i - prev`. Then push `i`.",
      },
    ],
    starterCode: {
      java: `import java.util.*;

class Solution {
    public int[] dailyTemperatures(int[] temperatures) {
        // Write your solution here
        return new int[temperatures.length];
    }
}`,
      typescript: `export function dailyTemperatures(temperatures: number[]): number[] {
  // Write your solution here
  return [];
}`,
      python: `def daily_temperatures(temperatures: list[int]) -> list[int]:
    # Write your solution here
    return []`,
    },
    testCases: [
      {
        id: "t1",
        label: "Mixed forecast",
        args: [[73, 74, 75, 71, 69, 72, 76, 73]],
        expected: [1, 1, 4, 2, 1, 1, 0, 0],
      },
      { id: "t2", label: "Strictly rising", args: [[30, 40, 50, 60]], expected: [1, 1, 1, 0] },
      { id: "t3", label: "Strictly falling", args: [[80, 70, 60, 50]], expected: [0, 0, 0, 0], isHidden: true },
      { id: "t4", label: "Equal temps", args: [[70, 70, 71]], expected: [2, 1, 0], isHidden: true },
    ],
    driverMeta: {
      functionName: "dailyTemperatures",
      pythonFunctionName: "daily_temperatures",
      params: [{ name: "temperatures", type: "int[]" }],
      returnType: "int[]",
    },
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    approachSummary: "Monotonic decreasing stack of unresolved day indices popped when a warmer day arrives.",
  },

  // ==================== 5. BINARY SEARCH ====================
  {
    slug: "binary-search-classic",
    patternSlug: "binary-search",
    leetcodeNumber: 704,
    leetcodeUrl: "https://leetcode.com/problems/binary-search/",
    title: "Binary Search",
    difficulty: "Easy",
    orderInPattern: 1,
    twinProblemSlug: "search-in-rotated-sorted-array",
    statementMd: `Given a strictly ascending integer array \`nums\` and an integer \`target\`, return the 0-based index of \`target\` in \`nums\`, or \`-1\` if it is not present.

Your solution must run in \`O(log n)\` time.`,
    constraints: [
      "1 <= nums.length <= 10^4",
      "-10^4 < nums[i], target < 10^4",
      "All elements in nums are distinct and sorted in ascending order.",
    ],
    examples: [
      { input: "nums = [-1, 0, 3, 5, 9, 12], target = 9", output: "4" },
      { input: "nums = [-1, 0, 3, 5, 9, 12], target = 2", output: "-1" },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Keep a closed search interval `[lo, hi]` and eliminate half of the remaining elements on each comparison.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "If `target` exists in `nums`, it must lie inside `[lo, hi]`. Use `mid = lo + (hi - lo) / 2` to avoid integer overflow.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "While `lo <= hi`: compute `mid`. If `nums[mid] == target`, return `mid`. If `nums[mid] < target`, `lo = mid + 1`; else `hi = mid - 1`. Return `-1` after the loop.",
      },
    ],
    starterCode: {
      java: `class Solution {
    public int search(int[] nums, int target) {
        // Write your solution here
        return -1;
    }
}`,
      typescript: `export function search(nums: number[], target: number): number {
  // Write your solution here
  return -1;
}`,
      python: `def search(nums: list[int], target: int) -> int:
    # Write your solution here
    return -1`,
    },
    testCases: [
      { id: "t1", label: "Found in right half", args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
      { id: "t2", label: "Not present", args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
      { id: "t3", label: "Single element hit", args: [[5], 5], expected: 0 },
      { id: "t4", label: "First element", args: [[-10, -3, 0, 4], -10], expected: 0, isHidden: true },
      { id: "t5", label: "Last element", args: [[-10, -3, 0, 4], 4], expected: 3, isHidden: true },
    ],
    driverMeta: {
      functionName: "search",
      pythonFunctionName: "search",
      params: [
        { name: "nums", type: "int[]" },
        { name: "target", type: "int" },
      ],
      returnType: "int",
    },
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    approachSummary: "Standard closed-interval `[lo, hi]` binary search.",
  },
  {
    slug: "search-in-rotated-sorted-array",
    patternSlug: "binary-search",
    leetcodeNumber: 33,
    leetcodeUrl: "https://leetcode.com/problems/search-in-rotated-sorted-array/",
    title: "Search in Rotated Sorted Array",
    difficulty: "Medium",
    orderInPattern: 2,
    twinProblemSlug: "koko-eating-bananas",
    statementMd: `An integer array \`nums\` of distinct values was originally sorted in ascending order and then rotated at an unknown pivot index.

Given \`nums\` and an integer \`target\`, return the index of \`target\` if found, or \`-1\` otherwise, in \`O(log n)\` time.`,
    constraints: [
      "1 <= nums.length <= 5000",
      "-10^4 <= nums[i], target <= 10^4",
      "All values of nums are unique.",
    ],
    examples: [
      { input: "nums = [4, 5, 6, 7, 0, 1, 2], target = 0", output: "4" },
      { input: "nums = [4, 5, 6, 7, 0, 1, 2], target = 3", output: "-1" },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "Whenever you split a rotated sorted array at `mid`, at least ONE of the two halves (`[lo..mid]` or `[mid..hi]`) is guaranteed to be completely sorted.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "Check which half is sorted (`nums[lo] <= nums[mid]` means left half is sorted). Then test whether `target` falls within that sorted half's `[min, max]` range.",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "If left half is sorted: if `nums[lo] <= target < nums[mid]` set `hi = mid - 1`, else `lo = mid + 1`. Otherwise right half is sorted: if `nums[mid] < target <= nums[hi]` set `lo = mid + 1`, else `hi = mid - 1`.",
      },
    ],
    starterCode: {
      java: `class Solution {
    public int search(int[] nums, int target) {
        // Write your solution here
        return -1;
    }
}`,
      typescript: `export function search(nums: number[], target: number): number {
  // Write your solution here
  return -1;
}`,
      python: `def search(nums: list[int], target: int) -> int:
    # Write your solution here
    return -1`,
    },
    testCases: [
      { id: "t1", label: "Target after pivot", args: [[4, 5, 6, 7, 0, 1, 2], 0], expected: 4 },
      { id: "t2", label: "Missing target", args: [[4, 5, 6, 7, 0, 1, 2], 3], expected: -1 },
      { id: "t3", label: "Single element miss", args: [[1], 0], expected: -1 },
      { id: "t4", label: "Two elements rotated", args: [[3, 1], 1], expected: 1, isHidden: true },
      { id: "t5", label: "Not rotated", args: [[1, 3, 5, 7], 5], expected: 2, isHidden: true },
    ],
    driverMeta: {
      functionName: "search",
      pythonFunctionName: "search",
      params: [
        { name: "nums", type: "int[]" },
        { name: "target", type: "int" },
      ],
      returnType: "int",
    },
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    approachSummary: "Identify the sorted half at `mid` and decide whether `target` lies inside its bounds.",
  },
  {
    slug: "koko-eating-bananas",
    patternSlug: "binary-search",
    leetcodeNumber: 875,
    leetcodeUrl: "https://leetcode.com/problems/koko-eating-bananas/",
    title: "Koko Eating Bananas",
    difficulty: "Medium",
    orderInPattern: 3,
    twinProblemSlug: "search-in-rotated-sorted-array",
    statementMd: `There are \`n\` piles of bananas where the \`i\`-th pile has \`piles[i]\` bananas. You have \`h\` hours before the guards return.

Choose a constant eating speed \`k\` (bananas per hour). Each hour, you pick one pile and eat up to \`k\` bananas from it (if a pile has fewer than \`k\`, you finish that pile and wait until the next hour).

Return the **minimum integer speed \`k\`** that lets you finish every pile within \`h\` hours.`,
    constraints: [
      "1 <= piles.length <= 10^4",
      "piles.length <= h <= 10^9",
      "1 <= piles[i] <= 10^9",
    ],
    examples: [
      { input: "piles = [3, 6, 7, 11], h = 8", output: "4" },
      { input: "piles = [30, 11, 23, 4, 20], h = 5", output: "30" },
    ],
    hints: [
      {
        tier: 1,
        title: "Pattern Nudge",
        content: "You aren't searching the array — you're binary searching the **answer space** of possible speeds `k` from `1` to `max(piles)`.",
      },
      {
        tier: 2,
        title: "Key Invariant",
        content: "If speed `k` can finish all piles within `h` hours, then any speed `> k` can too! Total hours for speed `k` is `sum(ceil(pile / k))` (watch out for 64-bit overflow when summing in Java!).",
      },
      {
        tier: 3,
        title: "Step-by-Step Approach",
        content: "Set `lo = 1`, `hi = max(piles)`. While `lo < hi`, test `mid`: compute `hours = sum((p + mid - 1) / mid)` using `long`. If `hours <= h`, `hi = mid`; else `lo = mid + 1`. Return `lo`.",
      },
    ],
    starterCode: {
      java: `class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        // Write your solution here
        return 0;
    }
}`,
      typescript: `export function minEatingSpeed(piles: number[], h: number): number {
  // Write your solution here
  return 0;
}`,
      python: `def min_eating_speed(piles: list[int], h: int) -> int:
    # Write your solution here
    return 0`,
    },
    testCases: [
      { id: "t1", label: "Basic piles", args: [[3, 6, 7, 11], 8], expected: 4 },
      { id: "t2", label: "Tight deadline", args: [[30, 11, 23, 4, 20], 5], expected: 30 },
      { id: "t3", label: "Slightly relaxed", args: [[30, 11, 23, 4, 20], 6], expected: 23 },
      { id: "t4", label: "Large values", args: [[805306368, 805306368, 805306368], 1000000000], expected: 3, isHidden: true },
    ],
    driverMeta: {
      functionName: "minEatingSpeed",
      pythonFunctionName: "min_eating_speed",
      params: [
        { name: "piles", type: "int[]" },
        { name: "h", type: "int" },
      ],
      returnType: "int",
    },
    timeComplexity: "O(n log(max(piles)))",
    spaceComplexity: "O(1)",
    approachSummary: "Binary search on the monotonic feasibility predicate over eating speed `k`.",
  },
];
