import type { ClarificationMap } from "./types";

export const CLARIFICATIONS_PART_2: ClarificationMap = {
  "contains-duplicate": {
    statement:
      "Given an integer array `nums`, return `true` if **any value appears at least twice** in the array, and return `false` if every element is distinct.",
    examples: [
      {
        input: "nums = [1, 2, 3, 1]",
        output: "true",
        explanation: "The value `1` appears at both index `0` and index `3`.",
      },
      {
        input: "nums = [1, 2, 3, 4]",
        output: "false",
        explanation: "All four elements are unique, so no duplicate exists.",
      },
    ],
  },
  "valid-anagram": {
    statement:
      "Given two lowercase English strings `s` and `t`, return `true` if `t` is an **anagram** of `s`, and `false` otherwise.\n\n- Two strings are anagrams if they contain the **exact same characters with the exact same frequencies**, just possibly in a different order.",
    examples: [
      {
        input: 's = "anagram", t = "nagaram"',
        output: "true",
        explanation:
          "Both strings contain three `a`s and one each of `n, g, r, m`, so one is a rearrangement of the other.",
      },
      {
        input: 's = "rat", t = "car"',
        output: "false",
        explanation: "`s` has `'t'` while `t` has `'c'`, so their character counts do not match.",
      },
    ],
  },
  "ransom-note": {
    statement:
      "Given two strings `ransomNote` and `magazine`, return `true` if `ransomNote` can be constructed by using characters from `magazine`, and `false` otherwise.\n\n- Each character occurrence in `magazine` can be used **at most once**.",
    examples: [
      {
        input: 'ransomNote = "aa", magazine = "aab"',
        output: "true",
        explanation:
          '`magazine` has two `a`s (and an unused `b`), which is enough to supply both `a`s needed by `"aa"`.',
      },
      {
        input: 'ransomNote = "aa", magazine = "ab"',
        output: "false",
        explanation:
          '`ransomNote` needs two `a`s, but `magazine` only contains one `a`.',
      },
    ],
  },
  "two-sum": {
    statement:
      "Given an array of integers `nums` and an integer `target`, return the **0-based indices** of the two distinct elements whose sum equals `target`.\n\n- You may not use the same element twice.\n- Exactly one valid pair is guaranteed to exist.",
    examples: [
      {
        input: "nums = [2, 7, 11, 15], target = 9",
        output: "[0, 1]",
        explanation: "`nums[0] + nums[1] = 2 + 7 = 9`, so return `[0, 1]`.",
      },
      {
        input: "nums = [3, 2, 4], target = 6",
        output: "[1, 2]",
        explanation:
          "`nums[1] + nums[2] = 2 + 4 = 6`. Notice you cannot use `nums[0] = 3` twice.",
      },
    ],
  },
  "first-unique-character": {
    statement:
      "Given a lowercase string `s`, find the **first character that appears exactly once** in the entire string and return its **0-based index**.\n\n- If every character repeats (no unique character exists), return `-1`.",
    examples: [
      {
        input: 's = "leetcode"',
        output: "0",
        explanation:
          "`'l'` at index `0` occurs only once in `\"leetcode\"`, making it the first non-repeating character.",
      },
      {
        input: 's = "loveleetcode"',
        output: "2",
        explanation:
          "`'l'` (index 0) and `'o'` (index 1) both repeat later, while `'v'` at index `2` appears only once.",
      },
    ],
  },
  "majority-element": {
    statement:
      "Given an integer array `nums` of length `n`, return the **majority element** — the value that appears **strictly more than `floor(n / 2)` times**.\n\n- You may assume a majority element always exists in `nums`.",
    examples: [
      {
        input: "nums = [3, 2, 3]",
        output: "3",
        explanation:
          "Array length is `3` (`floor(3 / 2) = 1`). Value `3` appears `2 > 1` times.",
      },
      {
        input: "nums = [2, 2, 1, 1, 1, 2, 2]",
        output: "2",
        explanation:
          "Length is `7` (`floor(7 / 2) = 3`). Value `2` appears `4 > 3` times, while `1` appears only `3` times.",
      },
    ],
  },
  "isomorphic-strings": {
    statement:
      "Two strings `s` and `t` of equal length are **isomorphic** if the characters in `s` can be replaced to produce `t` under a strict **one-to-one mapping**:\n\n- Every occurrence of a character in `s` must map to the **same** character in `t`.\n- **No two different characters** in `s` may map to the same character in `t` (a character may map to itself).\n\nReturn `true` if `s` and `t` are isomorphic, otherwise `false`.",
    examples: [
      {
        input: 's = "egg", t = "add"',
        output: "true",
        explanation:
          "Mapping `'e' -> 'a'` and `'g' -> 'd'` consistently transforms `\"egg\"` into `\"add\"` with no conflicts.",
      },
      {
        input: 's = "foo", t = "bar"',
        output: "false",
        explanation:
          "At index 1, `'o'` maps to `'a'`, but at index 2 the same `'o'` would need to map to `'r'` — a conflict.",
      },
    ],
  },
  "intersection-of-two-arrays": {
    statement:
      "Given two integer arrays `nums1` and `nums2`, return an array containing all **unique** integers that appear in **both** arrays.\n\n- Each common element must appear **only once** in the result, regardless of how many times it occurs in `nums1` or `nums2`.\n- Results may be returned in any order.",
    examples: [
      {
        input: "nums1 = [1, 2, 2, 1], nums2 = [2, 2]",
        output: "[2]",
        explanation:
          "Only `2` is present in both arrays, and duplicates are removed so the result is `[2]`.",
      },
      {
        input: "nums1 = [4, 9, 5], nums2 = [9, 4, 9, 8, 4]",
        output: "[4, 9]",
        explanation:
          "Both `4` and `9` appear in both arrays (while `5` and `8` appear in only one).",
      },
    ],
  },
  "group-anagrams": {
    statement:
      "Given an array of lowercase strings `strs`, group all strings that are **anagrams** of each other into sublists, and return the list of groups.\n\n- Two strings belong in the same group if one can be rearranged to form the other.\n- Groups and strings inside each group can be returned in any order.",
    examples: [
      {
        input: 'strs = ["eat","tea","tan","ate","nat","bat"]',
        output: '[["bat"],["nat","tan"],["ate","eat","tea"]]',
        explanation:
          '`"eat"`, `"tea"`, and `"ate"` share letters `{a, e, t}`; `"tan"` and `"nat"` share `{a, n, t}`; `"bat"` stands alone.',
      },
      {
        input: 'strs = [""]',
        output: '[[""]]',
        explanation: "A single empty string forms one group containing `[ \"\" ]`.",
      },
    ],
  },
  "top-k-frequent-elements": {
    statement:
      "Given an integer array `nums` and an integer `k`, return the **`k` most frequent elements** in the array.\n\n- The answer is guaranteed to be unique (no frequency tie at the `k`-th boundary).\n- You may return the `k` elements in any order; aim for better than `O(n log n)` time.",
    examples: [
      {
        input: "nums = [1, 1, 1, 2, 2, 3], k = 2",
        output: "[1, 2]",
        explanation:
          "Frequencies are `1 -> 3`, `2 -> 2`, `3 -> 1`. The top `2` most frequent values are `1` and `2`.",
      },
      {
        input: "nums = [1], k = 1",
        output: "[1]",
        explanation: "Only one element exists (`1`), so it is the top-1 most frequent.",
      },
    ],
  },
  "product-of-array-except-self": {
    statement:
      "Given an integer array `nums`, return an array `answer` of the same length where `answer[i]` equals the **product of all elements of `nums` except `nums[i]`**.\n\n- Your algorithm must run in **`O(n)` time** and **cannot use the division operator (`/`)** (note that `nums` may contain zeroes!).",
    examples: [
      {
        input: "nums = [1, 2, 3, 4]",
        output: "[24, 12, 8, 6]",
        explanation:
          "`answer[0] = 2*3*4 = 24`, `answer[1] = 1*3*4 = 12`, `answer[2] = 1*2*4 = 8`, `answer[3] = 1*2*3 = 6`.",
      },
      {
        input: "nums = [-1, 1, 0, -3, 3]",
        output: "[0, 0, 9, 0, 0]",
        explanation:
          "Every index except `2` includes the `0` in its product (yielding `0`). At index `2`, the product of the other four numbers is `(-1)*(1)*(-3)*(3) = 9`.",
      },
    ],
  },
  "longest-consecutive-sequence": {
    statement:
      "Given an **unsorted** array of integers `nums`, return the length of the **longest sequence of consecutive integers** (values increasing by `+1`, such as `1, 2, 3, 4`).\n\n- Elements do **not** need to be adjacent in `nums`, and duplicate numbers do not increase the sequence length.\n- Your algorithm must run in **`O(n)` time** (so sorting in `O(n log n)` is too slow).",
    examples: [
      {
        input: "nums = [100, 4, 200, 1, 3, 2]",
        output: "4",
        explanation:
          "The longest consecutive run present in `nums` is `[1, 2, 3, 4]`, which has length `4`.",
      },
      {
        input: "nums = [0, 3, 7, 2, 5, 8, 4, 6, 0, 1]",
        output: "9",
        explanation:
          "Ignoring the duplicate `0`, the array contains every integer from `0` through `8` (`0, 1, 2, 3, 4, 5, 6, 7, 8`), length `9`.",
      },
    ],
  },
  "subarray-sum-equals-k": {
    statement:
      "Given an integer array `nums` (which may contain **negative numbers and zeroes**) and an integer `k`, return the **total number of contiguous subarrays** whose elements sum to `k`.\n\n- Because elements can be negative, expanding a subarray can either increase or decrease its sum (so a simple positive-only sliding window will not work).",
    examples: [
      {
        input: "nums = [1, 1, 1], k = 2",
        output: "2",
        explanation:
          "Two contiguous subarrays sum to `2`: `nums[0..1] = [1, 1]` and `nums[1..2] = [1, 1]`.",
      },
      {
        input: "nums = [1, 2, 3], k = 3",
        output: "2",
        explanation:
          "Two contiguous subarrays sum to `3`: `[1, 2]` (indices 0–1) and `[3]` (index 2).",
      },
    ],
  },
  "contiguous-array": {
    statement:
      "Given a binary array `nums` containing only `0`s and `1`s, return the **maximum length** of a **contiguous subarray** that has an **equal number of `0`s and `1`s**.\n\n- If no non-empty subarray has equal counts of `0`s and `1`s, return `0`.",
    examples: [
      {
        input: "nums = [0, 1]",
        output: "2",
        explanation:
          "The full array `[0, 1]` has one `0` and one `1`, giving maximum length `2`.",
      },
      {
        input: "nums = [0, 1, 0]",
        output: "2",
        explanation:
          "Both `[0, 1]` (indices 0–1) and `[1, 0]` (indices 1–2) have one `0` and one `1`, so the maximum balanced length is `2`.",
      },
    ],
  },
  "continuous-subarray-sum": {
    statement:
      "Given a non-negative integer array `nums` and a positive integer `k`, return `true` if `nums` has a **good subarray**, or `false` otherwise.\n\nA subarray is **good** if:\n- It is contiguous and has length **at least `2`**, and\n- The sum of its elements is a **multiple of `k`** (i.e., `sum % k == 0`; note that `0` is always a multiple of `k`).",
    examples: [
      {
        input: "nums = [23, 2, 4, 6, 7], k = 6",
        output: "true",
        explanation:
          "The contiguous subarray `[2, 4]` has length `2` and sum `6`, which is a multiple of `6` (`6 % 6 == 0`).",
      },
      {
        input: "nums = [23, 2, 6, 4, 7], k = 13",
        output: "false",
        explanation:
          "No contiguous subarray of length `>= 2` has a sum divisible by `13`.",
      },
    ],
  },
  "valid-parentheses": {
    statement:
      "Given a string `s` containing only the bracket characters `'('`, `')'`, `'{'`, `'}'`, `'['`, and `']'`, determine if the input string is **valid**.\n\nA string is valid if:\n- Every opening bracket is closed by the **same type** of bracket.\n- Opening brackets are closed in the **correct LIFO order** (most recently opened bracket closes first).\n- Every closing bracket has a matching earlier opening bracket.",
    examples: [
      {
        input: 's = "()[]{}"',
        output: "true",
        explanation:
          "Each pair `()`, `[]`, and `{}` opens and immediately closes with its matching bracket.",
      },
      {
        input: 's = "(]"',
        output: "false",
        explanation:
          "`'('` is followed by `']'`, which is the wrong closing bracket type.",
      },
    ],
  },
  "baseball-game": {
    statement:
      "You are keeping score for a baseball game with an initially empty list of integer scores. Process each string in `operations` from left to right:\n\n- An integer `x` (e.g., `\"5\"`, `\"-2\"`): Record a new score of `x`.\n- `\"+\"`: Record a new score equal to the **sum of the previous two** scores.\n- `\"D\"`: Record a new score equal to **double the previous** score.\n- `\"C\"`: **Remove (invalidate)** the previous score from the record.\n\nReturn the **sum of all remaining scores** after applying every operation.",
    examples: [
      {
        input: 'operations = ["5","2","C","D","+"]',
        output: "30",
        explanation:
          'Record evolves: `[5]` → `[5, 2]` → `"C"` removes `2` giving `[5]` → `"D"` doubles `5` giving `[5, 10]` → `"+"` adds `5+10=15` giving `[5, 10, 15]`. Sum = `30`.',
      },
      {
        input: 'operations = ["5","-2","4","C","D","9","+","+"]',
        output: "27",
        explanation:
          'Final valid record is `[5, -2, -4, 9, 5, 14]`, whose sum is `5 - 2 - 4 + 9 + 5 + 14 = 27`.',
      },
    ],
  },
  "backspace-string-compare": {
    statement:
      "Given two strings `s` and `t`, return `true` if they are equal when both are typed into empty text editors, where `'#'` means pressing the **backspace** key.\n\n- Pressing `'#'` deletes the most recently typed character.\n- Pressing `'#'` on an already empty text editor leaves it empty.",
    examples: [
      {
        input: 's = "ab#c", t = "ad#c"',
        output: "true",
        explanation:
          'In `s`, `#` deletes `b` leaving `"ac"`. In `t`, `#` deletes `d` leaving `"ac"`. Both match.',
      },
      {
        input: 's = "a#c", t = "b"',
        output: "false",
        explanation: '`s` becomes `"c"` while `t` stays `"b"`, which are not equal.',
      },
    ],
  },
  "next-greater-element-i": {
    statement:
      "You are given two distinct-element arrays `nums1` and `nums2`, where every element of `nums1` also appears somewhere in `nums2`.\n\nFor each `nums1[i]`, locate its position `j` in `nums2`, then find the **first element strictly to the right of `j` in `nums2` that is strictly greater than `nums1[i]`**.\n\n- Return an array `ans` of length `nums1.length` containing that next greater value, or `-1` if no greater element exists to its right.",
    examples: [
      {
        input: "nums1 = [4, 1, 2], nums2 = [1, 3, 4, 2]",
        output: "[-1, 3, -1]",
        explanation:
          "In `nums2`: right of `4` is `[2]` (none greater → `-1`); right of `1` starts with `3 > 1` (`3`); right of `2` is empty (`-1`).",
      },
      {
        input: "nums1 = [2, 4], nums2 = [1, 2, 3, 4]",
        output: "[3, -1]",
        explanation:
          "In `nums2`: right of `2` the first greater value is `3`; `4` is at the end so it has no greater element (`-1`).",
      },
    ],
  },
  "evaluate-reverse-polish-notation": {
    statement:
      "Evaluate an arithmetic expression written in **Reverse Polish Notation (postfix notation)**, given as an array of string `tokens`.\n\n- Valid operators are `+`, `-`, `*`, and `/`.\n- Each operator applies to the **two most recent operands** (`left op right`, where `left` came before `right`).\n- Integer division **truncates toward zero** (e.g., `6 / -132 = 0`, `-7 / 2 = -3`).\n\nReturn the final integer value of the expression.",
    examples: [
      {
        input: 'tokens = ["2","1","+","3","*"]',
        output: "9",
        explanation:
          "First `2 + 1 = 3`, then `3 * 3 = 9` (equivalent to `(2 + 1) * 3`).",
      },
      {
        input: 'tokens = ["4","13","5","/","+"]',
        output: "6",
        explanation:
          "`13 / 5 = 2` (truncating toward zero), then `4 + 2 = 6` (equivalent to `4 + (13 / 5)`).",
      },
    ],
  },
  "daily-temperatures": {
    statement:
      "Given an array of integers `temperatures` representing daily temperatures, return an array `answer` where `answer[i]` is the **number of days you have to wait after day `i`** to get a **strictly warmer** temperature.\n\n- If no future day is strictly warmer than day `i`, set `answer[i] = 0`.",
    examples: [
      {
        input: "temperatures = [73, 74, 75, 71, 69, 72, 76, 73]",
        output: "[1, 1, 4, 2, 1, 1, 0, 0]",
        explanation:
          "Day 0 (`73`) waits `1` day for `74`; day 2 (`75`) waits `4` days for `76` at index 6; days 6 (`76`) and 7 (`73`) have no warmer day ahead (`0`).",
      },
      {
        input: "temperatures = [30, 40, 50, 60]",
        output: "[1, 1, 1, 0]",
        explanation:
          "Each of the first three days gets warmer the very next day (`1`), and the final day has no future days (`0`).",
      },
    ],
  },
  "asteroid-collision": {
    statement:
      "You are given an integer array `asteroids` representing asteroids in a row. For each asteroid, its **absolute value** is its size and its **sign** is its direction (`+` moves right, `-` moves left), all at the same speed.\n\n- Two asteroids collide **only** when a right-moving asteroid (`> 0`) is to the left of a left-moving asteroid (`< 0`).\n- When they meet, the **smaller** one explodes; if both have equal size, **both** explode.\n- Asteroids moving in the same direction (or away from each other like `[-5, 5]`) never collide.\n\nReturn the array of surviving asteroids in order.",
    examples: [
      {
        input: "asteroids = [5, 10, -5]",
        output: "[5, 10]",
        explanation:
          "`10` (right) and `-5` (left) collide; `10` survives because `10 > 5`. `5` and `10` both move right and never meet.",
      },
      {
        input: "asteroids = [8, -8]",
        output: "[]",
        explanation:
          "`8` and `-8` collide head-on with equal size, so both explode leaving `[]`.",
      },
    ],
  },
  "decode-string": {
    statement:
      "Given an encoded string `s`, return its decoded string.\n\n- The encoding rule is `k[encoded_string]`, meaning `encoded_string` inside the square brackets is repeated **exactly `k` times** (`k` is a positive integer, possibly multi-digit like `12[a]`).\n- Encodings may be **nested** (e.g., `3[a2[c]]`) and concatenated sequentially.",
    examples: [
      {
        input: 's = "3[a]2[bc]"',
        output: '"aaabcbc"',
        explanation:
          '`3[a]` expands to `"aaa"` and `2[bc]` expands to `"bcbc"`, giving `"aaabcbc"`.',
      },
      {
        input: 's = "3[a2[c]]"',
        output: '"accaccacc"',
        explanation:
          'Inner `2[c]` becomes `"cc"`, making `a2[c]` equal `"acc"`, which repeated 3 times gives `"accaccacc"`.',
      },
    ],
  },
  "car-fleet": {
    statement:
      "There are `n` cars on a single-lane highway heading toward `target` miles. Car `i` starts at `position[i]` miles and drives at `speed[i]` miles/hour.\n\n- A car **cannot pass** a slower car ahead of it; instead, it catches up and drives bumper-to-bumper at the slower car's speed, forming a **car fleet**.\n- Cars arriving at `target` at the exact same moment also merge into one fleet.\n\nReturn the total number of distinct **car fleets** that arrive at `target`.",
    examples: [
      {
        input: "target = 12, position = [10,8,0,5,3], speed = [2,4,1,1,3]",
        output: "3",
        explanation:
          "From closest to target: car at 10 (1h) and car at 8 (1h) meet at 12 (fleet 1); car at 5 (7h) and car at 3 (3h) merge before 12 (fleet 2); car at 0 (12h) arrives alone (fleet 3) → `3` fleets.",
      },
      {
        input: "target = 10, position = [3], speed = [3]",
        output: "1",
        explanation: "With only one car, it forms `1` fleet.",
      },
    ],
  },
  "largest-rectangle-in-histogram": {
    statement:
      "Given an array of non-negative integers `heights` representing a histogram where every bar has width `1`, return the **area of the largest rectangle** that can be formed completely inside the histogram.\n\n- A rectangle spanning contiguous bars `[l..r]` has height `min(heights[l..r])` and area `(r - l + 1) * min(heights[l..r])`.",
    examples: [
      {
        input: "heights = [2, 1, 5, 6, 2, 3]",
        output: "10",
        explanation:
          "Bars at indices `2` (`height = 5`) and `3` (`height = 6`) form a rectangle of width `2` and height `min(5, 6) = 5` → area `2 * 5 = 10`.",
      },
      {
        input: "heights = [2, 4]",
        output: "4",
        explanation:
          "Using both bars gives `2 * min(2, 4) = 4`, and using just bar `1` alone also gives `1 * 4 = 4`.",
      },
    ],
  },
  "binary-search-classic": {
    statement:
      "Given an array of integers `nums` sorted in **strictly ascending order** and an integer `target`, search for `target` in `nums`.\n\n- If `target` exists, return its **0-based index**; otherwise, return `-1`.\n- Your solution must run in **`O(log n)` time**.",
    examples: [
      {
        input: "nums = [-1, 0, 3, 5, 9, 12], target = 9",
        output: "4",
        explanation: "`9` exists in `nums` at 0-based index `4`.",
      },
      {
        input: "nums = [-1, 0, 3, 5, 9, 12], target = 2",
        output: "-1",
        explanation: "`2` is not present anywhere in `nums`, so return `-1`.",
      },
    ],
  },
  "search-insert-position": {
    statement:
      "Given a sorted array of **distinct** integers `nums` and a `target` value, return the 0-based index if `target` is found.\n\n- If `target` is not present, return the index where it **would be inserted** so that `nums` remains sorted in ascending order.\n- Your algorithm must run in **`O(log n)` time**.",
    examples: [
      {
        input: "nums = [1, 3, 5, 6], target = 5",
        output: "2",
        explanation: "`5` is found directly at index `2`.",
      },
      {
        input: "nums = [1, 3, 5, 6], target = 2",
        output: "1",
        explanation:
          "`2` is not in `nums`, and belongs between `1` (index 0) and `3` (index 1) → insert at index `1`.",
      },
    ],
  },
  "sqrt-x": {
    statement:
      "Given a non-negative integer `x`, compute and return the **integer square root** of `x`, rounded **down** to the nearest integer (`floor(sqrt(x))`).\n\n- Do **not** use built-in exponent or square-root functions such as `Math.sqrt`, `pow`, or `** 0.5`.\n- Watch out for 32-bit integer overflow when squaring `mid * mid`.",
    examples: [
      {
        input: "x = 4",
        output: "2",
        explanation: "`2 * 2 = 4`, so the exact square root is `2`.",
      },
      {
        input: "x = 8",
        output: "2",
        explanation:
          "`sqrt(8) ≈ 2.828`. Rounding down gives `2` because `2^2 = 4 <= 8` while `3^2 = 9 > 8`.",
      },
    ],
  },
  "valid-perfect-square": {
    statement:
      "Given a positive integer `num`, return `true` if `num` is a **perfect square** (there exists an integer `k` such that `k * k == num`), and `false` otherwise.\n\n- Do **not** use any built-in square-root library function.",
    examples: [
      {
        input: "num = 16",
        output: "true",
        explanation: "`4 * 4 = 16`, so `16` is a perfect square.",
      },
      {
        input: "num = 14",
        output: "false",
        explanation:
          "`3 * 3 = 9 < 14` and `4 * 4 = 16 > 14`, so no integer squares to `14`.",
      },
    ],
  },
  "peak-index-in-a-mountain-array": {
    statement:
      "An array `arr` is guaranteed to be a **mountain array**: its values strictly increase up to a single peak index `i`, and then strictly decrease after `i` (`arr[0] < ... < arr[i] > ... > arr[n - 1]`).\n\nReturn the **0-based index `i` of the peak** in **`O(log n)` time**.",
    examples: [
      {
        input: "arr = [0, 1, 0]",
        output: "1",
        explanation: "The maximum value `1` sits at index `1` (`0 < 1 > 0`).",
      },
      {
        input: "arr = [0, 10, 5, 2]",
        output: "1",
        explanation: "`10` at index `1` is strictly greater than both neighbors (`0` and `5`).",
      },
    ],
  },
  "find-first-and-last-position": {
    statement:
      "Given an array of integers `nums` sorted in **non-decreasing order** (may contain duplicates) and an integer `target`, find the **starting and ending 0-based indices** of `target`.\n\n- Return `[firstIndex, lastIndex]`.\n- If `target` is not found in `nums`, return `[-1, -1]`.\n- Your solution must run in **`O(log n)` time**.",
    examples: [
      {
        input: "nums = [5, 7, 7, 8, 8, 10], target = 8",
        output: "[3, 4]",
        explanation: "`8` first appears at index `3` and last appears at index `4`.",
      },
      {
        input: "nums = [5, 7, 7, 8, 8, 10], target = 6",
        output: "[-1, -1]",
        explanation: "`6` does not appear in `nums`, so return `[-1, -1]`.",
      },
    ],
  },
  "search-a-2d-matrix": {
    statement:
      "You are given an `m x n` integer `matrix` with two properties:\n\n- Each row is sorted in non-decreasing order from left to right.\n- The first integer of each row is **strictly greater** than the last integer of the previous row (so reading row-by-row forms one globally sorted list).\n\nGiven an integer `target`, return `true` if `target` is in `matrix` or `false` otherwise, in **`O(log(m * n))` time**.",
    examples: [
      {
        input: "matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3",
        output: "true",
        explanation: "`3` is located in row `0`, column `1`.",
      },
      {
        input: "matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 13",
        output: "false",
        explanation:
          "Row `1` goes `10 -> 11 -> 16 -> 20`, skipping `13`, so `target` is not in the matrix.",
      },
    ],
  },
  "find-minimum-in-rotated-sorted-array": {
    statement:
      "An array of **unique** integers originally sorted in ascending order was rotated between `1` and `n` times (e.g., `[0, 1, 2, 4, 5, 6, 7]` rotated 4 times becomes `[4, 5, 6, 7, 0, 1, 2]`).\n\nGiven the rotated array `nums`, return its **minimum element** in **`O(log n)` time**.",
    examples: [
      {
        input: "nums = [3, 4, 5, 1, 2]",
        output: "1",
        explanation:
          "The original sorted array `[1, 2, 3, 4, 5]` was rotated 3 times; the smallest element is `1`.",
      },
      {
        input: "nums = [4, 5, 6, 7, 0, 1, 2]",
        output: "0",
        explanation: "The rotation pivot drops from `7` to `0`, making `0` the minimum.",
      },
    ],
  },
  "search-in-rotated-sorted-array": {
    statement:
      "An ascending array of **distinct** integers was rotated at an unknown pivot index (e.g., `[0,1,2,4,5,6,7]` → `[4,5,6,7,0,1,2]`).\n\nGiven the rotated array `nums` and an integer `target`, return the **0-based index** of `target` if it exists in `nums`, or `-1` otherwise, in **`O(log n)` time**.",
    examples: [
      {
        input: "nums = [4, 5, 6, 7, 0, 1, 2], target = 0",
        output: "4",
        explanation: "`0` is located at index `4` in the rotated array.",
      },
      {
        input: "nums = [4, 5, 6, 7, 0, 1, 2], target = 3",
        output: "-1",
        explanation: "`3` does not exist in `nums`, so return `-1`.",
      },
    ],
  },
  "koko-eating-bananas": {
    statement:
      "Koko has `n` piles of bananas, where the `i`-th pile has `piles[i]` bananas, and `h` hours before the guards return.\n\n- Koko chooses a constant integer eating speed `k` (bananas per hour).\n- Each hour she picks one pile and eats `k` bananas from it (if the pile has fewer than `k`, she eats the whole pile and **waits out the rest of that hour**, taking `ceil(piles[i] / k)` hours per pile).\n\nReturn the **minimum integer speed `k`** that allows Koko to finish all piles within `h` hours.",
    examples: [
      {
        input: "piles = [3, 6, 7, 11], h = 8",
        output: "4",
        explanation:
          "At speed `k = 4`, hours needed are `ceil(3/4) + ceil(6/4) + ceil(7/4) + ceil(11/4) = 1 + 2 + 2 + 3 = 8 <= 8`. Speed `3` would take `10` hours (too slow).",
      },
      {
        input: "piles = [30, 11, 23, 4, 20], h = 5",
        output: "30",
        explanation:
          "With `5` piles and only `h = 5` hours, Koko must finish 1 pile per hour, so `k` must equal the largest pile (`30`).",
      },
    ],
  },
  "capacity-to-ship-packages": {
    statement:
      "A conveyor belt has packages with weights `weights[0], weights[1], ..., weights[n-1]` that must be shipped **in the exact order given** within `days` days.\n\n- Each day, you load consecutive packages onto the ship until adding the next package would exceed the ship's weight capacity.\n- You cannot reorder or split individual packages.\n\nReturn the **minimum ship weight capacity** needed to ship all packages within `days` days.",
    examples: [
      {
        input: "weights = [1,2,3,4,5,6,7,8,9,10], days = 5",
        output: "15",
        explanation:
          "With capacity `15`, packages ship in 5 days: `[1,2,3,4,5]` (15), `[6,7]` (13), `[8]` (8), `[9]` (9), `[10]` (10). Capacity `14` requires 6 days.",
      },
      {
        input: "weights = [3,2,2,4,1,4], days = 3",
        output: "6",
        explanation:
          "With capacity `6`: Day 1 `[3, 2]` (5), Day 2 `[2, 4]` (6), Day 3 `[1, 4]` (5) → 3 days total.",
      },
    ],
  },
};
