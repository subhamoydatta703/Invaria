import type { ClarificationMap } from "./types";

export const CLARIFICATIONS_PART_1: ClarificationMap = {
  "valid-palindrome": {
    statement:
      "A phrase is a **palindrome** if, after converting all uppercase letters into lowercase and removing all non-alphanumeric characters (everything except letters `a-z` and digits `0-9`), it reads the same forward and backward.\n\nGiven a string `s`, return `true` if it is a palindrome, or `false` otherwise.\n\n- Spaces, punctuation, and symbols are ignored.\n- An empty string (or one with only non-alphanumeric characters) counts as a valid palindrome.",
    examples: [
      {
        input: 's = "A man, a plan, a canal: Panama"',
        output: "true",
        explanation:
          'After lowercasing and removing spaces/punctuation, `s` becomes `"amanaplanacanalpanama"`, which reads identically forward and backward.',
      },
      {
        input: 's = "race a car"',
        output: "false",
        explanation:
          'Cleaning `s` produces `"raceacar"`. Comparing inward from the ends matches `r, a, c`, then fails at `e` vs `a`.',
      },
    ],
  },
  "move-zeroes": {
    statement:
      "Given an integer array `nums`, move all `0`s to the end of the array while keeping the **relative order** of all non-zero elements unchanged, and return the resulting array.\n\n- Non-zero elements must stay in the exact order they originally appeared.\n- Aim to rearrange elements in-place without allocating a separate copy.",
    examples: [
      {
        input: "nums = [0, 1, 0, 3, 12]",
        output: "[1, 3, 12, 0, 0]",
        explanation:
          "The non-zero elements `[1, 3, 12]` stay in their original relative order at the front, and the two `0`s are placed at the end.",
      },
      {
        input: "nums = [0]",
        output: "[0]",
        explanation: "There is only a single `0`, so the array remains `[0]`.",
      },
    ],
  },
  "squares-of-a-sorted-array": {
    statement:
      "Given an integer array `nums` sorted in **non-decreasing order** (which may contain negative numbers, zeroes, and positives), return a new array containing the square of each number, also sorted in **non-decreasing order**.\n\n- Note that squaring a negative number like `-4` gives `16`, which can be larger than the squares of positive numbers in the middle of the array.",
    examples: [
      {
        input: "nums = [-4, -1, 0, 3, 10]",
        output: "[0, 1, 9, 16, 100]",
        explanation:
          "Squaring each element gives `[16, 1, 0, 9, 100]`. Sorting those squares in non-decreasing order produces `[0, 1, 9, 16, 100]`.",
      },
      {
        input: "nums = [-7, -3, 2, 3, 11]",
        output: "[4, 9, 9, 49, 121]",
        explanation:
          "Squaring gives `[49, 9, 4, 9, 121]`. Both `-3` and `3` square to `9`, so the sorted result is `[4, 9, 9, 49, 121]`.",
      },
    ],
  },
  "is-subsequence": {
    statement:
      "Given two strings `s` and `t`, return `true` if `s` is a **subsequence** of `t`, or `false` otherwise.\n\n- A **subsequence** is formed by deleting zero or more characters from `t` **without changing the relative order** of the remaining characters (unlike a substring, characters do not need to be adjacent).\n- An empty string `s = \"\"` is always a subsequence of any string `t`.",
    examples: [
      {
        input: 's = "abc", t = "ahbgdc"',
        output: "true",
        explanation:
          'Characters `a` (index 0), `b` (index 2), and `c` (index 5) appear inside `"ahbgdc"` in left-to-right order.',
      },
      {
        input: 's = "axc", t = "ahbgdc"',
        output: "false",
        explanation:
          'The character `x` does not appear anywhere in `"ahbgdc"`, so `"axc"` cannot be formed.',
      },
    ],
  },
  "remove-duplicates-from-sorted-array": {
    statement:
      "Given an integer array `nums` sorted in **non-decreasing order**, remove duplicates in-place so that each unique value appears **only once** at the beginning of `nums`, keeping their original sorted order.\n\n- Return `k`, the number of unique elements in `nums`.\n- The first `k` slots of `nums` should hold the unique elements; values beyond index `k - 1` do not matter.",
    examples: [
      {
        input: "nums = [1, 1, 2]",
        output: "2",
        explanation:
          "The unique elements are `[1, 2]`, so there are `k = 2` unique values.",
      },
      {
        input: "nums = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]",
        output: "5",
        explanation:
          "Compacting duplicates leaves `[0, 1, 2, 3, 4]` in the first 5 positions, so return `5`.",
      },
    ],
  },
  "reverse-vowels-of-a-string": {
    statement:
      "Given a string `s`, reverse **only the vowels** in the string and return the resulting string.\n\n- The vowels are `'a', 'e', 'i', 'o', 'u'` in both **lowercase and uppercase** (`'A', 'E', 'I', 'O', 'U'`).\n- All consonants, digits, spaces, and symbols must remain at their exact original positions.",
    examples: [
      {
        input: 's = "IceCreAm"',
        output: '"AceCreIm"',
        explanation:
          'The vowels in order are `[\'I\', \'e\', \'e\', \'A\']`. Reversing them to `[\'A\', \'e\', \'e\', \'I\']` while keeping consonants fixed produces `"AceCreIm"`.',
      },
      {
        input: 's = "leetcode"',
        output: '"leotcede"',
        explanation:
          'The vowels are `[\'e\', \'e\', \'o\', \'e\']`. Reversing them to `[\'e\', \'o\', \'e\', \'e\']` turns `"leetcode"` into `"leotcede"`.',
      },
    ],
  },
  "two-sum-ii-sorted": {
    statement:
      "Given a **1-indexed** array of integers `numbers` that is already sorted in non-decreasing order, find two distinct elements whose sum equals `target`.\n\n- Return their **1-based** indices as `[index1, index2]` where `1 <= index1 < index2 <= numbers.length`.\n- You may not use the same element twice.\n- Exactly one valid solution is guaranteed to exist, and your solution should use constant `O(1)` extra space.",
    examples: [
      {
        input: "numbers = [2, 7, 11, 15], target = 9",
        output: "[1, 2]",
        explanation:
          "`numbers[0] + numbers[1] = 2 + 7 = 9`. Converting 0-based indices `(0, 1)` to 1-based gives `[1, 2]`.",
      },
      {
        input: "numbers = [2, 3, 4], target = 6",
        output: "[1, 3]",
        explanation:
          "`2 + 4 = 6` at 0-based positions `0` and `2`, which are 1-based indices `[1, 3]`.",
      },
    ],
  },
  "container-with-most-water": {
    statement:
      "You are given an integer array `height` of length `n`, where `height[i]` represents a vertical line drawn from `(i, 0)` to `(i, height[i])`.\n\nChoose **two lines** at indices `i < j` that together with the x-axis form a container holding the **maximum amount of water**, and return that maximum area.\n\n- The water area between lines `i` and `j` is `width * minHeight = (j - i) * min(height[i], height[j])` (the container cannot be slanted).",
    examples: [
      {
        input: "height = [1, 8, 6, 2, 5, 4, 8, 3, 7]",
        output: "49",
        explanation:
          "Choosing index `1` (`height = 8`) and index `8` (`height = 7`) gives width `8 - 1 = 7` and limiting height `min(8, 7) = 7`, for an area of `7 * 7 = 49`.",
      },
      {
        input: "height = [1, 1]",
        output: "1",
        explanation:
          "Only one pair of lines exists (`i = 0, j = 1`), giving width `1` and height `1` → area `1 * 1 = 1`.",
      },
    ],
  },
  "sort-colors": {
    statement:
      "Given an array `nums` where every element is `0` (red), `1` (white), or `2` (blue), sort the array **in-place** so all `0`s come first, followed by all `1`s, followed by all `2`s, and return the sorted array.\n\n- Solve this **without using your language's built-in sort function**.\n- Aim for a single-pass `O(n)` time, `O(1)` extra space solution.",
    examples: [
      {
        input: "nums = [2, 0, 2, 1, 1, 0]",
        output: "[0, 0, 1, 1, 2, 2]",
        explanation:
          "Grouping all two `0`s first, two `1`s in the middle, and two `2`s at the end yields `[0, 0, 1, 1, 2, 2]`.",
      },
      {
        input: "nums = [2, 0, 1]",
        output: "[0, 1, 2]",
        explanation: "Rearranging the three colors in ascending order gives `[0, 1, 2]`.",
      },
    ],
  },
  "boats-to-save-people": {
    statement:
      "You are given an array `people` where `people[i]` is the weight of the `i`-th person, and an infinite supply of rescue boats.\n\n- Each boat can carry a maximum weight of `limit`.\n- Each boat can carry **at most 2 people** at the same time (as long as their combined weight is `<= limit`).\n\nReturn the **minimum number of boats** required to carry every person.",
    examples: [
      {
        input: "people = [1, 2], limit = 3",
        output: "1",
        explanation:
          "Both people fit in a single boat because `1 + 2 = 3 <= 3`.",
      },
      {
        input: "people = [3, 2, 2, 1], limit = 3",
        output: "3",
        explanation:
          "Pair `(1, 2)` in boat 1 (`weight 3`), put `2` alone in boat 2, and `3` alone in boat 3 → `3` boats total.",
      },
    ],
  },
  "3sum": {
    statement:
      "Given an integer array `nums`, return **all unique triplets** `[nums[i], nums[j], nums[k]]` such that `i`, `j`, and `k` are three distinct indices and `nums[i] + nums[j] + nums[k] == 0`.\n\n- The output must **not contain duplicate triplets** (e.g., `[-1, 0, 1]` and `[0, 1, -1]` count as the same triplet).\n- Sort each triplet in ascending order, and return the list of triplets in sorted lexicographical order.",
    examples: [
      {
        input: "nums = [-1, 0, 1, 2, -1, -4]",
        output: "[[-1, -1, 2], [-1, 0, 1]]",
        explanation:
          "Two distinct value combinations sum to `0`: `-1 + (-1) + 2 = 0` and `-1 + 0 + 1 = 0`. Duplicate `[-1, 0, 1]` formed by the other `-1` is excluded.",
      },
      {
        input: "nums = [0, 1, 1]",
        output: "[]",
        explanation: "The only possible triplet sums to `0 + 1 + 1 = 2 != 0`, so return `[]`.",
      },
    ],
  },
  "trapping-rain-water": {
    statement:
      "Given `n` non-negative integers `height` representing an elevation map where the width of each bar is `1`, compute the total units of rainwater trapped between the bars after raining.\n\n- Water trapped above index `i` is bounded by the **shorter** of the tallest bar to its left and the tallest bar to its right: `max(0, min(maxLeft, maxRight) - height[i])`.",
    examples: [
      {
        input: "height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]",
        output: "6",
        explanation:
          "Water fills the valleys: `1` unit at index 2, `1` at index 4, `2` at index 5, `1` at index 6, and `1` at index 9 → `1 + 1 + 2 + 1 + 1 = 6` units.",
      },
      {
        input: "height = [4, 2, 0, 3, 2, 5]",
        output: "9",
        explanation:
          "Between left wall `4` (index 0) and right wall `5` (index 5), the water level sits at height `4`: `(4-2) + (4-0) + (4-3) + (4-2) = 2 + 4 + 1 + 2 = 9` units.",
      },
    ],
  },
  "best-time-to-buy-and-sell-stock": {
    statement:
      "You are given an array `prices` where `prices[i]` is the price of a stock on day `i`.\n\nMaximize your profit by choosing a **single day to buy** one share and a **different later day to sell** it (`buyDay < sellDay`).\n\n- Return the maximum profit achievable.\n- If prices only decrease and no positive profit is possible, return `0`.",
    examples: [
      {
        input: "prices = [7, 1, 5, 3, 6, 4]",
        output: "5",
        explanation:
          "Buy on day 1 at price `1` and sell on day 4 at price `6` for a maximum profit of `6 - 1 = 5`. (You cannot buy at `1` and sell on day 0 at `7` because selling must happen after buying.)",
      },
      {
        input: "prices = [7, 6, 4, 3, 1]",
        output: "0",
        explanation:
          "Prices strictly decline every day, so no buy-then-sell pair produces a profit; return `0`.",
      },
    ],
  },
  "max-sum-subarray-size-k": {
    statement:
      "Given an integer array `nums` (which may include negative values) and an integer `k`, find the **maximum possible sum** of any **contiguous subarray** of exact length `k`.\n\n- A contiguous subarray consists of `k` adjacent elements `nums[i], nums[i+1], ..., nums[i+k-1]`.",
    examples: [
      {
        input: "nums = [1, 12, -5, -6, 50, 3], k = 4",
        output: "51",
        explanation:
          "The three length-4 subarrays are `[1, 12, -5, -6]` (sum `2`), `[12, -5, -6, 50]` (sum `51`), and `[-5, -6, 50, 3]` (sum `42`). The maximum sum is `51`.",
      },
      {
        input: "nums = [5], k = 1",
        output: "5",
        explanation: "The only length-1 subarray is `[5]`, whose sum is `5`.",
      },
    ],
  },
  "contains-duplicate-ii": {
    statement:
      "Given an integer array `nums` and an integer `k`, return `true` if there exist two **distinct** indices `i` and `j` such that:\n\n- `nums[i] == nums[j]` (same value), **and**\n- `|i - j| <= k` (they are at most `k` positions apart).\n\nOtherwise, return `false`.",
    examples: [
      {
        input: "nums = [1, 2, 3, 1], k = 3",
        output: "true",
        explanation:
          "Value `1` appears at index `0` and index `3`, and their distance is `|3 - 0| = 3 <= k`.",
      },
      {
        input: "nums = [1, 2, 3, 1, 2, 3], k = 2",
        output: "false",
        explanation:
          "Every repeated value (`1`, `2`, `3`) is `3` indices apart (`|3 - 0| = 3 > 2`), so no duplicate pair is within distance `2`.",
      },
    ],
  },
  "minimum-difference-k-scores": {
    statement:
      "You are given a 0-indexed integer array `nums` where `nums[i]` is the score of the `i`-th student, and an integer `k`.\n\nPick the scores of any **`k` students** so that the difference between the **highest** and **lowest** of the `k` chosen scores is **minimized**, and return that minimum difference.\n\n- The chosen `k` students do **not** need to be adjacent in the original array.",
    examples: [
      {
        input: "nums = [9, 4, 1, 7], k = 2",
        output: "2",
        explanation:
          "Sorting gives `[1, 4, 7, 9]`. Comparing adjacent pairs of size 2 gives `4-1 = 3`, `7-4 = 3`, and `9-7 = 2`. Picking `[7, 9]` minimizes the gap to `2`.",
      },
      {
        input: "nums = [90], k = 1",
        output: "0",
        explanation:
          "With `k = 1`, the highest and lowest chosen score is the same element (`90 - 90 = 0`).",
      },
    ],
  },
  "longest-substring-without-repeating": {
    statement:
      "Given a string `s`, return the length of the **longest contiguous substring** that contains **no duplicate characters**.\n\n- A **substring** must be contiguous (unlike a subsequence, you cannot skip characters in between).\n- If `s` is empty, return `0`.",
    examples: [
      {
        input: 's = "abcabcbb"',
        output: "3",
        explanation:
          'The longest substring with all unique characters is `"abc"` (or `"bca"` / `"cab"`), which has length `3`.',
      },
      {
        input: 's = "pwwkew"',
        output: "3",
        explanation:
          'The longest valid substring is `"wke"` (length `3`). Note that `"pwke"` is a subsequence, not a contiguous substring.',
      },
    ],
  },
  "max-consecutive-ones-iii": {
    statement:
      "Given a binary array `nums` (containing only `0`s and `1`s) and an integer `k`, return the **maximum number of consecutive `1`s** in the array if you are allowed to flip **at most `k` `0`s** into `1`s.\n\n- Equivalently, find the longest contiguous subarray containing at most `k` zeroes.",
    examples: [
      {
        input: "nums = [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], k = 2",
        output: "6",
        explanation:
          "Flipping the `0`s at indices `5` and `10` creates six consecutive `1`s from index `5` to `10`: `[1, 1, 1, 1, 1, 1]` (length `6`).",
      },
      {
        input: "nums = [0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1], k = 3",
        output: "10",
        explanation:
          "Flipping the three `0`s at indices `4`, `5`, and `9` yields a contiguous block of `10` ones from index `2` through `11`.",
      },
    ],
  },
  "fruit-into-baskets": {
    statement:
      "You are walking along a row of fruit trees represented by an integer array `fruits`, where `fruits[i]` is the **type** of fruit on tree `i`.\n\n- You have **2 baskets**, and each basket can hold an unlimited quantity of **only one fruit type**.\n- Starting from any tree, you must pick exactly one fruit from every consecutive tree moving right until you encounter a 3rd fruit type that won't fit.\n\nReturn the **maximum number of fruits** you can collect (equivalently, the longest contiguous subarray containing **at most 2 distinct values**).",
    examples: [
      {
        input: "fruits = [1, 2, 1]",
        output: "3",
        explanation:
          "Only two fruit types (`1` and `2`) exist across the entire row, so you can pick from all `3` trees.",
      },
      {
        input: "fruits = [1, 2, 3, 2, 2]",
        output: "4",
        explanation:
          "Starting at index `1`, you can pick `[2, 3, 2, 2]` using baskets for types `2` and `3`, collecting `4` fruits.",
      },
    ],
  },
  "minimum-size-subarray-sum": {
    statement:
      "Given an array of **positive integers** `nums` and a positive integer `target`, return the **minimal length** of a **contiguous subarray** whose sum is greater than or equal to `target`.\n\n- If no contiguous subarray reaches `target`, return `0`.",
    examples: [
      {
        input: "target = 7, nums = [2, 3, 1, 2, 4, 3]",
        output: "2",
        explanation:
          "The subarray `[4, 3]` at the end has sum `4 + 3 = 7 >= 7` and length `2`, which is shorter than `[2, 3, 1, 2]` (length `4`).",
      },
      {
        input: "target = 11, nums = [1, 1, 1, 1, 1]",
        output: "0",
        explanation:
          "Even the entire array sums to only `5 < 11`, so no valid subarray exists; return `0`.",
      },
    ],
  },
  "longest-repeating-character-replacement": {
    statement:
      "You are given an uppercase English string `s` and an integer `k`. You can choose any character of the string and change it to any other uppercase English letter, at most **`k` times**.\n\nReturn the length of the **longest contiguous substring** containing the **same single letter** you can achieve after performing at most `k` replacements.",
    examples: [
      {
        input: 's = "ABAB", k = 2',
        output: "4",
        explanation:
          'Replace the two `A`s with `B`s (or both `B`s with `A`s) to turn the entire string into `"BBBB"` (length `4`).',
      },
      {
        input: 's = "AABABBA", k = 1',
        output: "4",
        explanation:
          'In substring `"AABA"` (or `"BABB"`), replacing the single minority character gives `"AAAA"` (or `"BBBB"`), achieving length `4`.',
      },
    ],
  },
  "permutation-in-string": {
    statement:
      "Given two lowercase English strings `s1` and `s2`, return `true` if `s2` contains **any permutation (rearrangement / anagram)** of `s1` as a **contiguous substring**, or `false` otherwise.\n\n- A permutation of `s1` must have the exact same length and the exact same character frequencies as `s1`.",
    examples: [
      {
        input: 's1 = "ab", s2 = "eidbaooo"',
        output: "true",
        explanation:
          '`s2` contains the contiguous substring `"ba"` (indices 3–4), which is a permutation of `"ab"`.',
      },
      {
        input: 's1 = "ab", s2 = "eidboaoo"',
        output: "false",
        explanation:
          'Although `b` and `a` both appear in `s2`, they are separated by `o`, so no length-2 contiguous window is a permutation of `"ab"`.',
      },
    ],
  },
  "find-all-anagrams-in-a-string": {
    statement:
      "Given two lowercase English strings `s` and `p`, return an array of **all 0-based start indices** where a contiguous substring of `s` is an **anagram** of `p`.\n\n- An anagram uses the exact same letters as `p` with the same frequencies, in any order.\n- Return the indices in **ascending order** (or `[]` if none exist).",
    examples: [
      {
        input: 's = "cbaebabacd", p = "abc"',
        output: "[0, 6]",
        explanation:
          'Substring `"cba"` starting at index `0` and `"bac"` starting at index `6` are both anagrams of `"abc"`.',
      },
      {
        input: 's = "abab", p = "ab"',
        output: "[0, 1, 2]",
        explanation:
          'The length-2 windows at indices `0` (`"ab"`), `1` (`"ba"`), and `2` (`"ab"`) are all anagrams of `"ab"`.',
      },
    ],
  },
  "minimum-window-substring": {
    statement:
      "Given two strings `s` and `t`, return the **shortest contiguous substring** of `s` such that **every character in `t` (including duplicate counts)** is present inside that substring.\n\n- Matching is case-sensitive (`'A'` and `'a'` are different characters).\n- If no substring of `s` covers all characters of `t`, return the empty string `\"\"`.",
    examples: [
      {
        input: 's = "ADOBECODEBANC", t = "ABC"',
        output: '"BANC"',
        explanation:
          'Substrings `"ADOBEC"` (len 6), `"CODEBA"` (len 6), and `"BANC"` (len 4) all contain `A`, `B`, and `C`. The shortest is `"BANC"`.',
      },
      {
        input: 's = "a", t = "aa"',
        output: '""',
        explanation:
          '`t` requires two `a`s, but `s` only contains one `a`, so no valid window exists.',
      },
    ],
  },
};
