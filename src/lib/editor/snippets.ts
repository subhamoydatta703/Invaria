import type { Monaco } from "@monaco-editor/react";
import type { Language } from "@/types/dsa";

interface SnippetDef {
  label: string;
  insertText: string;
  detail: string;
  kind?: "snippet" | "method" | "property";
}

interface MonacoPositionLike {
  lineNumber: number;
  column: number;
}

interface MonacoModelLike {
  getValue(): string;
  getValueInRange(range: {
    startLineNumber: number;
    startColumn: number;
    endLineNumber: number;
    endColumn: number;
  }): string;
  getWordUntilPosition(position: MonacoPositionLike): {
    startColumn: number;
    endColumn: number;
  };
}

// ==================== JAVA SNIPPETS & CONTEXTUAL MEMBERS ====================

const JAVA_STANDALONE: SnippetDef[] = [
  {
    label: "fori",
    insertText: "for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n    $0\n}",
    detail: "For loop (index)",
  },
  {
    label: "forr",
    insertText: "for (int ${1:i} = ${2:n} - 1; ${1:i} >= 0; ${1:i}--) {\n    $0\n}",
    detail: "Reverse for loop",
  },
  {
    label: "fore",
    insertText: "for (${1:int} ${2:x} : ${3:nums}) {\n    $0\n}",
    detail: "Enhanced for-each loop",
  },
  {
    label: "while",
    insertText: "while (${1:condition}) {\n    $0\n}",
    detail: "While loop",
  },
  {
    label: "hm",
    insertText: "Map<${1:Integer}, ${2:Integer}> ${3:map} = new HashMap<>();$0",
    detail: "HashMap declaration",
  },
  {
    label: "hs",
    insertText: "Set<${1:Integer}> ${2:set} = new HashSet<>();$0",
    detail: "HashSet declaration",
  },
  {
    label: "al",
    insertText: "List<${1:Integer}> ${2:list} = new ArrayList<>();$0",
    detail: "ArrayList declaration",
  },
  {
    label: "dq",
    insertText: "Deque<${1:Integer}> ${2:dq} = new ArrayDeque<>();$0",
    detail: "ArrayDeque (Queue / Stack)",
  },
  {
    label: "pq",
    insertText: "PriorityQueue<${1:Integer}> ${2:pq} = new PriorityQueue<>();$0",
    detail: "Min-Heap PriorityQueue",
  },
  {
    label: "pqmax",
    insertText: "PriorityQueue<${1:Integer}> ${2:pq} = new PriorityQueue<>(Collections.reverseOrder());$0",
    detail: "Max-Heap PriorityQueue",
  },
  {
    label: "sb",
    insertText: "StringBuilder ${1:sb} = new StringBuilder();$0",
    detail: "StringBuilder declaration",
  },
  {
    label: "arr2d",
    insertText: "int[][] ${1:dp} = new int[${2:m}][${3:n}];$0",
    detail: "2D int array",
  },
  {
    label: "asort",
    insertText: "Arrays.sort(${1:nums});$0",
    detail: "Arrays.sort(arr)",
  },
  {
    label: "afill",
    insertText: "Arrays.fill(${1:arr}, ${2:-1});$0",
    detail: "Arrays.fill(arr, val)",
  },
  {
    label: "csort",
    insertText: "Collections.sort(${1:list});$0",
    detail: "Collections.sort(list)",
  },
  {
    label: "mmax",
    insertText: "Math.max(${1:a}, ${2:b})$0",
    detail: "Math.max(a, b)",
  },
  {
    label: "mmin",
    insertText: "Math.min(${1:a}, ${2:b})$0",
    detail: "Math.min(a, b)",
  },
  {
    label: "mabs",
    insertText: "Math.abs(${1:x})$0",
    detail: "Math.abs(x)",
  },
  {
    label: "imax",
    insertText: "Integer.MAX_VALUE",
    detail: "Integer.MAX_VALUE",
  },
  {
    label: "imin",
    insertText: "Integer.MIN_VALUE",
    detail: "Integer.MIN_VALUE",
  },
  {
    label: "sout",
    insertText: "System.out.println(${1:val});$0",
    detail: "System.out.println(...)",
  },
  {
    label: "dummy",
    insertText: "ListNode ${1:dummy} = new ListNode(0, ${2:head});$0",
    detail: "ListNode dummy head",
  },
  {
    label: "listnode",
    insertText: "ListNode ${1:node} = new ListNode(${2:val});$0",
    detail: "ListNode instance",
  },
  {
    label: "treenode",
    insertText: "TreeNode ${1:node} = new TreeNode(${2:val});$0",
    detail: "TreeNode instance",
  },
];

const JAVA_MEMBER_GROUPS: Record<string, SnippetDef[]> = {
  system: [
    { label: "out", insertText: "out", detail: "System.out (PrintStream)", kind: "property" },
    { label: "err", insertText: "err", detail: "System.err (PrintStream)", kind: "property" },
    { label: "arraycopy", insertText: "arraycopy(${1:src}, ${2:0}, ${3:dest}, ${4:0}, ${5:len});$0", detail: "System.arraycopy", kind: "method" },
  ],
  printstream: [
    { label: "println", insertText: "println(${1:val});$0", detail: "Print line", kind: "method" },
    { label: "print", insertText: "print(${1:val});$0", detail: "Print without newline", kind: "method" },
    { label: "printf", insertText: 'printf("${1:%d\\n}", ${2:val});$0', detail: "Formatted print", kind: "method" },
  ],
  arrays_static: [
    { label: "sort", insertText: "sort(${1:nums});$0", detail: "Arrays.sort(arr)", kind: "method" },
    { label: "fill", insertText: "fill(${1:arr}, ${2:-1});$0", detail: "Arrays.fill(arr, val)", kind: "method" },
    { label: "copyOf", insertText: "copyOf(${1:arr}, ${2:newLen})$0", detail: "Arrays.copyOf(arr, len)", kind: "method" },
    { label: "copyOfRange", insertText: "copyOfRange(${1:arr}, ${2:from}, ${3:to})$0", detail: "Arrays.copyOfRange", kind: "method" },
    { label: "equals", insertText: "equals(${1:a}, ${2:b})$0", detail: "Arrays.equals(a, b)", kind: "method" },
    { label: "asList", insertText: "asList(${1:items})$0", detail: "Arrays.asList(...)", kind: "method" },
    { label: "toString", insertText: "toString(${1:arr})$0", detail: "Arrays.toString(arr)", kind: "method" },
    { label: "binarySearch", insertText: "binarySearch(${1:arr}, ${2:key})$0", detail: "Arrays.binarySearch", kind: "method" },
  ],
  collections_static: [
    { label: "sort", insertText: "sort(${1:list});$0", detail: "Collections.sort(list)", kind: "method" },
    { label: "reverse", insertText: "reverse(${1:list});$0", detail: "Collections.reverse(list)", kind: "method" },
    { label: "reverseOrder", insertText: "reverseOrder()", detail: "Collections.reverseOrder()", kind: "method" },
    { label: "max", insertText: "max(${1:coll})$0", detail: "Collections.max(coll)", kind: "method" },
    { label: "min", insertText: "min(${1:coll})$0", detail: "Collections.min(coll)", kind: "method" },
    { label: "swap", insertText: "swap(${1:list}, ${2:i}, ${3:j});$0", detail: "Collections.swap", kind: "method" },
  ],
  math_static: [
    { label: "max", insertText: "max(${1:a}, ${2:b})$0", detail: "Math.max(a, b)", kind: "method" },
    { label: "min", insertText: "min(${1:a}, ${2:b})$0", detail: "Math.min(a, b)", kind: "method" },
    { label: "abs", insertText: "abs(${1:x})$0", detail: "Math.abs(x)", kind: "method" },
    { label: "pow", insertText: "pow(${1:a}, ${2:b})$0", detail: "Math.pow(a, b)", kind: "method" },
    { label: "sqrt", insertText: "sqrt(${1:x})$0", detail: "Math.sqrt(x)", kind: "method" },
  ],
  integer_static: [
    { label: "MAX_VALUE", insertText: "MAX_VALUE", detail: "2^31 - 1", kind: "property" },
    { label: "MIN_VALUE", insertText: "MIN_VALUE", detail: "-2^31", kind: "property" },
    { label: "parseInt", insertText: "parseInt(${1:s})$0", detail: "Integer.parseInt(s)", kind: "method" },
    { label: "valueOf", insertText: "valueOf(${1:s})$0", detail: "Integer.valueOf(s)", kind: "method" },
    { label: "compare", insertText: "compare(${1:a}, ${2:b})$0", detail: "Integer.compare(a, b)", kind: "method" },
    { label: "bitCount", insertText: "bitCount(${1:n})$0", detail: "Integer.bitCount(n)", kind: "method" },
  ],
  character_static: [
    { label: "isLetterOrDigit", insertText: "isLetterOrDigit(${1:c})$0", detail: "Character.isLetterOrDigit(c)", kind: "method" },
    { label: "isDigit", insertText: "isDigit(${1:c})$0", detail: "Character.isDigit(c)", kind: "method" },
    { label: "isLetter", insertText: "isLetter(${1:c})$0", detail: "Character.isLetter(c)", kind: "method" },
    { label: "toLowerCase", insertText: "toLowerCase(${1:c})$0", detail: "Character.toLowerCase(c)", kind: "method" },
    { label: "toUpperCase", insertText: "toUpperCase(${1:c})$0", detail: "Character.toUpperCase(c)", kind: "method" },
  ],
  string_static: [
    { label: "valueOf", insertText: "valueOf(${1:val})$0", detail: "String.valueOf(val)", kind: "method" },
    { label: "join", insertText: 'join("${1:,}", ${2:parts})$0', detail: "String.join(delim, parts)", kind: "method" },
  ],
  array: [
    { label: "length", insertText: "length", detail: "Array length", kind: "property" },
  ],
  string: [
    { label: "length", insertText: "length()", detail: "String.length()", kind: "method" },
    { label: "charAt", insertText: "charAt(${1:i})$0", detail: "String.charAt(index)", kind: "method" },
    { label: "substring", insertText: "substring(${1:start}, ${2:end})$0", detail: "String.substring(start, end)", kind: "method" },
    { label: "toCharArray", insertText: "toCharArray()", detail: "String.toCharArray()", kind: "method" },
    { label: "indexOf", insertText: "indexOf(${1:str})$0", detail: "String.indexOf(str)", kind: "method" },
    { label: "equals", insertText: "equals(${1:other})$0", detail: "String.equals(other)", kind: "method" },
    { label: "toLowerCase", insertText: "toLowerCase()", detail: "String.toLowerCase()", kind: "method" },
    { label: "isEmpty", insertText: "isEmpty()", detail: "String.isEmpty()", kind: "method" },
    { label: "split", insertText: 'split("${1: }")$0', detail: "String.split(regex)", kind: "method" },
  ],
  stringbuilder: [
    { label: "append", insertText: "append(${1:val})$0", detail: "StringBuilder.append(val)", kind: "method" },
    { label: "length", insertText: "length()", detail: "StringBuilder.length()", kind: "method" },
    { label: "charAt", insertText: "charAt(${1:i})$0", detail: "StringBuilder.charAt(i)", kind: "method" },
    { label: "deleteCharAt", insertText: "deleteCharAt(${1:idx})$0", detail: "StringBuilder.deleteCharAt(idx)", kind: "method" },
    { label: "reverse", insertText: "reverse()", detail: "StringBuilder.reverse()", kind: "method" },
    { label: "toString", insertText: "toString()", detail: "StringBuilder.toString()", kind: "method" },
  ],
  map: [
    { label: "put", insertText: "put(${1:key}, ${2:val})$0", detail: "Map.put(key, val)", kind: "method" },
    { label: "get", insertText: "get(${1:key})$0", detail: "Map.get(key)", kind: "method" },
    { label: "getOrDefault", insertText: "getOrDefault(${1:key}, ${2:0})$0", detail: "Map.getOrDefault(key, default)", kind: "method" },
    { label: "containsKey", insertText: "containsKey(${1:key})$0", detail: "Map.containsKey(key)", kind: "method" },
    { label: "remove", insertText: "remove(${1:key})$0", detail: "Map.remove(key)", kind: "method" },
    { label: "computeIfAbsent", insertText: "computeIfAbsent(${1:key}, k -> new ArrayList<>())$0", detail: "Map.computeIfAbsent", kind: "method" },
    { label: "size", insertText: "size()", detail: "Map.size()", kind: "method" },
    { label: "isEmpty", insertText: "isEmpty()", detail: "Map.isEmpty()", kind: "method" },
    { label: "keySet", insertText: "keySet()", detail: "Map.keySet()", kind: "method" },
    { label: "values", insertText: "values()", detail: "Map.values()", kind: "method" },
    { label: "entrySet", insertText: "entrySet()", detail: "Map.entrySet()", kind: "method" },
  ],
  set: [
    { label: "add", insertText: "add(${1:val})$0", detail: "Set.add(val)", kind: "method" },
    { label: "contains", insertText: "contains(${1:val})$0", detail: "Set.contains(val)", kind: "method" },
    { label: "remove", insertText: "remove(${1:val})$0", detail: "Set.remove(val)", kind: "method" },
    { label: "size", insertText: "size()", detail: "Set.size()", kind: "method" },
    { label: "isEmpty", insertText: "isEmpty()", detail: "Set.isEmpty()", kind: "method" },
  ],
  list: [
    { label: "add", insertText: "add(${1:val})$0", detail: "List.add(val)", kind: "method" },
    { label: "get", insertText: "get(${1:idx})$0", detail: "List.get(idx)", kind: "method" },
    { label: "set", insertText: "set(${1:idx}, ${2:val})$0", detail: "List.set(idx, val)", kind: "method" },
    { label: "remove", insertText: "remove(${1:idx})$0", detail: "List.remove(idx)", kind: "method" },
    { label: "contains", insertText: "contains(${1:val})$0", detail: "List.contains(val)", kind: "method" },
    { label: "size", insertText: "size()", detail: "List.size()", kind: "method" },
    { label: "isEmpty", insertText: "isEmpty()", detail: "List.isEmpty()", kind: "method" },
  ],
  deque: [
    { label: "offer", insertText: "offer(${1:val})$0", detail: "Queue.offer(val)", kind: "method" },
    { label: "poll", insertText: "poll()", detail: "Queue.poll()", kind: "method" },
    { label: "peek", insertText: "peek()", detail: "Queue / Stack peek()", kind: "method" },
    { label: "push", insertText: "push(${1:val})$0", detail: "Deque / Stack push(val)", kind: "method" },
    { label: "pop", insertText: "pop()", detail: "Deque / Stack pop()", kind: "method" },
    { label: "addFirst", insertText: "addFirst(${1:val})$0", detail: "Deque.addFirst(val)", kind: "method" },
    { label: "addLast", insertText: "addLast(${1:val})$0", detail: "Deque.addLast(val)", kind: "method" },
    { label: "pollFirst", insertText: "pollFirst()", detail: "Deque.pollFirst()", kind: "method" },
    { label: "pollLast", insertText: "pollLast()", detail: "Deque.pollLast()", kind: "method" },
    { label: "peekFirst", insertText: "peekFirst()", detail: "Deque.peekFirst()", kind: "method" },
    { label: "peekLast", insertText: "peekLast()", detail: "Deque.peekLast()", kind: "method" },
    { label: "size", insertText: "size()", detail: "Deque.size()", kind: "method" },
    { label: "isEmpty", insertText: "isEmpty()", detail: "Deque.isEmpty()", kind: "method" },
  ],
  pq: [
    { label: "offer", insertText: "offer(${1:val})$0", detail: "PriorityQueue.offer(val)", kind: "method" },
    { label: "poll", insertText: "poll()", detail: "PriorityQueue.poll()", kind: "method" },
    { label: "peek", insertText: "peek()", detail: "PriorityQueue.peek()", kind: "method" },
    { label: "add", insertText: "add(${1:val})$0", detail: "PriorityQueue.add(val)", kind: "method" },
    { label: "size", insertText: "size()", detail: "PriorityQueue.size()", kind: "method" },
    { label: "isEmpty", insertText: "isEmpty()", detail: "PriorityQueue.isEmpty()", kind: "method" },
  ],
  listnode: [
    { label: "val", insertText: "val", detail: "ListNode.val", kind: "property" },
    { label: "next", insertText: "next", detail: "ListNode.next", kind: "property" },
  ],
  treenode: [
    { label: "val", insertText: "val", detail: "TreeNode.val", kind: "property" },
    { label: "left", insertText: "left", detail: "TreeNode.left", kind: "property" },
    { label: "right", insertText: "right", detail: "TreeNode.right", kind: "property" },
  ],
};

function resolveJavaMembers(receiverChain: string, fullCode: string): SnippetDef[] {
  if (receiverChain === "System") return JAVA_MEMBER_GROUPS.system;
  if (receiverChain === "System.out" || receiverChain === "System.err") {
    return JAVA_MEMBER_GROUPS.printstream;
  }
  if (receiverChain === "Arrays") return JAVA_MEMBER_GROUPS.arrays_static;
  if (receiverChain === "Collections") return JAVA_MEMBER_GROUPS.collections_static;
  if (receiverChain === "Math") return JAVA_MEMBER_GROUPS.math_static;
  if (receiverChain === "Integer") return JAVA_MEMBER_GROUPS.integer_static;
  if (receiverChain === "Character") return JAVA_MEMBER_GROUPS.character_static;
  if (receiverChain === "String") return JAVA_MEMBER_GROUPS.string_static;

  const varName = receiverChain.split(".").pop() ?? "";
  if (!varName) return [];

  // Infer variable type from Java declarations in the current file
  const escaped = varName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const declRegex = new RegExp(
    `\\b(Map|HashMap|TreeMap|LinkedHashMap|Set|HashSet|TreeSet|List|ArrayList|LinkedList|Deque|ArrayDeque|Queue|Stack|PriorityQueue|StringBuilder|String|ListNode|TreeNode|int|long|char|boolean|double)(?:<[^>;()]*>)?((?:\\[\\s*\\])*)\\s+${escaped}\\b`
  );
  const match = fullCode.match(declRegex);
  if (match) {
    const baseType = match[1];
    const arrayBrackets = match[2];
    if (arrayBrackets && arrayBrackets.length > 0) return JAVA_MEMBER_GROUPS.array;
    if (baseType === "String") return JAVA_MEMBER_GROUPS.string;
    if (baseType === "StringBuilder") return JAVA_MEMBER_GROUPS.stringbuilder;
    if (baseType.endsWith("Map")) return JAVA_MEMBER_GROUPS.map;
    if (baseType.endsWith("Set")) return JAVA_MEMBER_GROUPS.set;
    if (baseType === "List" || baseType === "ArrayList") return JAVA_MEMBER_GROUPS.list;
    if (
      baseType === "Deque" ||
      baseType === "ArrayDeque" ||
      baseType === "Queue" ||
      baseType === "LinkedList" ||
      baseType === "Stack"
    ) {
      return JAVA_MEMBER_GROUPS.deque;
    }
    if (baseType === "PriorityQueue") return JAVA_MEMBER_GROUPS.pq;
    if (baseType === "ListNode") return JAVA_MEMBER_GROUPS.listnode;
    if (baseType === "TreeNode") return JAVA_MEMBER_GROUPS.treenode;
  }

  // Fallback for common chained node fields like curr.next. or root.left.
  if (varName === "next") return JAVA_MEMBER_GROUPS.listnode;
  if (varName === "left" || varName === "right") return JAVA_MEMBER_GROUPS.treenode;

  // Unknown receiver: return empty instead of noisy unrelated methods
  return [];
}

// ==================== TYPESCRIPT SNIPPETS ====================

const TS_STANDALONE: SnippetDef[] = [
  {
    label: "fori",
    insertText: "for (let ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n  $0\n}",
    detail: "For loop (index)",
  },
  {
    label: "forr",
    insertText: "for (let ${1:i} = ${2:n} - 1; ${1:i} >= 0; ${1:i}--) {\n  $0\n}",
    detail: "Reverse for loop",
  },
  {
    label: "forof",
    insertText: "for (const ${1:item} of ${2:items}) {\n  $0\n}",
    detail: "For-of loop",
  },
  {
    label: "while",
    insertText: "while (${1:condition}) {\n  $0\n}",
    detail: "While loop",
  },
  {
    label: "map",
    insertText: "const ${1:map} = new Map<${2:number}, ${3:number}>();$0",
    detail: "Map declaration",
  },
  {
    label: "set",
    insertText: "const ${1:set} = new Set<${2:number}>();$0",
    detail: "Set declaration",
  },
  {
    label: "mapInc",
    insertText: "${1:map}.set(${2:key}, (${1:map}.get(${2:key}) ?? 0) + 1);$0",
    detail: "Increment frequency in Map",
  },
  {
    label: "arrfill",
    insertText: "const ${1:arr} = new Array<${2:number}>(${3:n}).fill(${4:0});$0",
    detail: "Filled 1D array",
  },
  {
    label: "arr2d",
    insertText:
      "const ${1:dp} = Array.from({ length: ${2:m} }, () => new Array<${3:number}>(${4:n}).fill(${5:0}));$0",
    detail: "Filled 2D array",
  },
  {
    label: "mmax",
    insertText: "Math.max(${1:a}, ${2:b})$0",
    detail: "Math.max(a, b)",
  },
  {
    label: "mmin",
    insertText: "Math.min(${1:a}, ${2:b})$0",
    detail: "Math.min(a, b)",
  },
  {
    label: "mabs",
    insertText: "Math.abs(${1:x})$0",
    detail: "Math.abs(x)",
  },
  {
    label: "mfloor",
    insertText: "Math.floor(${1:val})$0",
    detail: "Math.floor(val)",
  },
  {
    label: "inf",
    insertText: "Infinity",
    detail: "Positive Infinity",
  },
  {
    label: "ninf",
    insertText: "-Infinity",
    detail: "Negative Infinity",
  },
  {
    label: "clg",
    insertText: "console.log(${1:val});$0",
    detail: "Debug log",
  },
  {
    label: "dummy",
    insertText: "const ${1:dummy} = new ListNode(0, ${2:head});$0",
    detail: "ListNode dummy head",
  },
  {
    label: "listnode",
    insertText: "const ${1:node} = new ListNode(${2:val});$0",
    detail: "ListNode instance",
  },
  {
    label: "treenode",
    insertText: "const ${1:node} = new TreeNode(${2:val});$0",
    detail: "TreeNode instance",
  },
];

const TS_ARRAY_MEMBERS: SnippetDef[] = [
  {
    label: "sortnum",
    insertText: "sort((a, b) => a - b)$0",
    detail: "Numeric ascending sort",
    kind: "method",
  },
  {
    label: "sortdesc",
    insertText: "sort((a, b) => b - a)$0",
    detail: "Numeric descending sort",
    kind: "method",
  },
];

const TS_STRING_MEMBERS: SnippetDef[] = [
  {
    label: "charCodeIdx",
    insertText: "charCodeAt(${1:i}) - 97$0",
    detail: "Lowercase char index (0..25)",
    kind: "method",
  },
];

function resolveTsMembers(receiverChain: string, fullCode: string): SnippetDef[] {
  // Never inject custom dot snippets onto globals like console., Math., Object., Number., Array.
  if (
    receiverChain === "console" ||
    receiverChain === "Math" ||
    receiverChain === "Object" ||
    receiverChain === "Number" ||
    receiverChain === "Array" ||
    receiverChain === "JSON"
  ) {
    return [];
  }

  const varName = receiverChain.split(".").pop() ?? "";
  if (!varName) return [];

  const escaped = varName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  // Typed array param/variable or array literal / new Array / Array.from
  const isArray =
    new RegExp(`\\b${escaped}\\s*:\\s*(?:[\\w<>| ]+\\[\\]|Array<)`).test(fullCode) ||
    new RegExp(`\\b${escaped}\\s*=\\s*(?:\\[|new\\s+Array\\b|Array\\.from\\b)`).test(
      fullCode
    );
  if (isArray) return TS_ARRAY_MEMBERS;

  // Typed string param/variable or string literal
  const isString =
    new RegExp(`\\b${escaped}\\s*:\\s*string\\b`).test(fullCode) ||
    new RegExp(`\\b${escaped}\\s*=\\s*["'\`]`).test(fullCode);
  if (isString) return TS_STRING_MEMBERS;

  // Let Monaco's built-in TypeScript IntelliSense handle everything else cleanly
  return [];
}

// ==================== PYTHON SNIPPETS & CONTEXTUAL MEMBERS ====================

const PYTHON_STANDALONE: SnippetDef[] = [
  {
    label: "fori",
    insertText: "for ${1:i} in range(${2:n}):\n    $0",
    detail: "For loop over range",
  },
  {
    label: "forr",
    insertText: "for ${1:i} in range(${2:n} - 1, -1, -1):\n    $0",
    detail: "Reverse range loop",
  },
  {
    label: "foren",
    insertText: "for ${1:i}, ${2:val} in enumerate(${3:nums}):\n    $0",
    detail: "Enumerate loop",
  },
  {
    label: "while",
    insertText: "while ${1:condition}:\n    $0",
    detail: "While loop",
  },
  {
    label: "dd",
    insertText: "${1:freq} = defaultdict(${2:int})$0",
    detail: "defaultdict(int)",
  },
  {
    label: "ddl",
    insertText: "${1:graph} = defaultdict(list)$0",
    detail: "defaultdict(list)",
  },
  {
    label: "cnt",
    insertText: "${1:freq} = Counter(${2:nums})$0",
    detail: "collections.Counter",
  },
  {
    label: "dq",
    insertText: "${1:q} = deque([${2:start}])$0",
    detail: "collections.deque",
  },
  {
    label: "grid2d",
    insertText: "${1:dp} = [[${2:0}] * ${3:n} for _ in range(${4:m})]$0",
    detail: "2D list comprehension",
  },
  {
    label: "heappush",
    insertText: "heapq.heappush(${1:heap}, ${2:item})$0",
    detail: "heapq.heappush(heap, item)",
  },
  {
    label: "heappop",
    insertText: "heapq.heappop(${1:heap})$0",
    detail: "heapq.heappop(heap)",
  },
  {
    label: "heapify",
    insertText: "heapq.heapify(${1:nums})$0",
    detail: "heapq.heapify(list)",
  },
  {
    label: "ordidx",
    insertText: "ord(${1:ch}) - ord('a')$0",
    detail: "Lowercase char index (0..25)",
  },
  {
    label: "inf",
    insertText: 'float("inf")',
    detail: "Positive infinity",
  },
  {
    label: "ninf",
    insertText: 'float("-inf")',
    detail: "Negative infinity",
  },
  {
    label: "dummy",
    insertText: "${1:dummy} = ListNode(0, ${2:head})$0",
    detail: "ListNode dummy head",
  },
  {
    label: "listnode",
    insertText: "${1:node} = ListNode(${2:val})$0",
    detail: "ListNode instance",
  },
  {
    label: "treenode",
    insertText: "${1:node} = TreeNode(${2:val})$0",
    detail: "TreeNode instance",
  },
];

const PYTHON_MEMBER_GROUPS: Record<string, SnippetDef[]> = {
  heapq_mod: [
    { label: "heappush", insertText: "heappush(${1:heap}, ${2:item})$0", detail: "heapq.heappush", kind: "method" },
    { label: "heappop", insertText: "heappop(${1:heap})$0", detail: "heapq.heappop", kind: "method" },
    { label: "heapify", insertText: "heapify(${1:nums})$0", detail: "heapq.heapify", kind: "method" },
    { label: "nlargest", insertText: "nlargest(${1:k}, ${2:iterable})$0", detail: "heapq.nlargest", kind: "method" },
    { label: "nsmallest", insertText: "nsmallest(${1:k}, ${2:iterable})$0", detail: "heapq.nsmallest", kind: "method" },
  ],
  math_mod: [
    { label: "inf", insertText: "inf", detail: "math.inf", kind: "property" },
    { label: "gcd", insertText: "gcd(${1:a}, ${2:b})$0", detail: "math.gcd(a, b)", kind: "method" },
    { label: "sqrt", insertText: "sqrt(${1:x})$0", detail: "math.sqrt(x)", kind: "method" },
    { label: "ceil", insertText: "ceil(${1:x})$0", detail: "math.ceil(x)", kind: "method" },
    { label: "floor", insertText: "floor(${1:x})$0", detail: "math.floor(x)", kind: "method" },
    { label: "comb", insertText: "comb(${1:n}, ${2:k})$0", detail: "math.comb(n, k)", kind: "method" },
  ],
  list: [
    { label: "append", insertText: "append(${1:val})$0", detail: "list.append(val)", kind: "method" },
    { label: "pop", insertText: "pop()", detail: "list.pop()", kind: "method" },
    { label: "extend", insertText: "extend(${1:iterable})$0", detail: "list.extend()", kind: "method" },
    { label: "insert", insertText: "insert(${1:idx}, ${2:val})$0", detail: "list.insert(idx, val)", kind: "method" },
    { label: "remove", insertText: "remove(${1:val})$0", detail: "list.remove(val)", kind: "method" },
    { label: "reverse", insertText: "reverse()", detail: "list.reverse()", kind: "method" },
    { label: "sort", insertText: "sort()", detail: "list.sort()", kind: "method" },
    { label: "sortkey", insertText: "sort(key=lambda ${1:x}: ${2:x})$0", detail: "list.sort(key=lambda ...)", kind: "method" },
    { label: "copy", insertText: "copy()", detail: "list.copy()", kind: "method" },
    { label: "count", insertText: "count(${1:val})$0", detail: "list.count(val)", kind: "method" },
    { label: "index", insertText: "index(${1:val})$0", detail: "list.index(val)", kind: "method" },
  ],
  deque: [
    { label: "append", insertText: "append(${1:val})$0", detail: "deque.append(val)", kind: "method" },
    { label: "appendleft", insertText: "appendleft(${1:val})$0", detail: "deque.appendleft(val)", kind: "method" },
    { label: "pop", insertText: "pop()", detail: "deque.pop()", kind: "method" },
    { label: "popleft", insertText: "popleft()", detail: "deque.popleft()", kind: "method" },
    { label: "extend", insertText: "extend(${1:iterable})$0", detail: "deque.extend()", kind: "method" },
  ],
  dict: [
    { label: "get", insertText: "get(${1:key}, ${2:0})$0", detail: "dict.get(key, default)", kind: "method" },
    { label: "items", insertText: "items()", detail: "dict.items()", kind: "method" },
    { label: "keys", insertText: "keys()", detail: "dict.keys()", kind: "method" },
    { label: "values", insertText: "values()", detail: "dict.values()", kind: "method" },
    { label: "pop", insertText: "pop(${1:key}, ${2:None})$0", detail: "dict.pop(key, default)", kind: "method" },
    { label: "setdefault", insertText: "setdefault(${1:key}, ${2:[]})$0", detail: "dict.setdefault", kind: "method" },
    { label: "update", insertText: "update(${1:other})$0", detail: "dict.update(other)", kind: "method" },
    { label: "most_common", insertText: "most_common(${1:k})$0", detail: "Counter.most_common(k)", kind: "method" },
  ],
  set: [
    { label: "add", insertText: "add(${1:val})$0", detail: "set.add(val)", kind: "method" },
    { label: "remove", insertText: "remove(${1:val})$0", detail: "set.remove(val)", kind: "method" },
    { label: "discard", insertText: "discard(${1:val})$0", detail: "set.discard(val)", kind: "method" },
    { label: "pop", insertText: "pop()", detail: "set.pop()", kind: "method" },
  ],
  str: [
    { label: "split", insertText: "split(${1:sep})$0", detail: "str.split(sep)", kind: "method" },
    { label: "join", insertText: "join(${1:iterable})$0", detail: "str.join(iterable)", kind: "method" },
    { label: "strip", insertText: "strip()", detail: "str.strip()", kind: "method" },
    { label: "lower", insertText: "lower()", detail: "str.lower()", kind: "method" },
    { label: "upper", insertText: "upper()", detail: "str.upper()", kind: "method" },
    { label: "isalnum", insertText: "isalnum()", detail: "str.isalnum()", kind: "method" },
    { label: "isalpha", insertText: "isalpha()", detail: "str.isalpha()", kind: "method" },
    { label: "isdigit", insertText: "isdigit()", detail: "str.isdigit()", kind: "method" },
    { label: "startswith", insertText: "startswith(${1:prefix})$0", detail: "str.startswith", kind: "method" },
    { label: "endswith", insertText: "endswith(${1:suffix})$0", detail: "str.endswith", kind: "method" },
    { label: "replace", insertText: "replace(${1:old}, ${2:new})$0", detail: "str.replace", kind: "method" },
  ],
  listnode: [
    { label: "val", insertText: "val", detail: "ListNode.val", kind: "property" },
    { label: "next", insertText: "next", detail: "ListNode.next", kind: "property" },
  ],
  treenode: [
    { label: "val", insertText: "val", detail: "TreeNode.val", kind: "property" },
    { label: "left", insertText: "left", detail: "TreeNode.left", kind: "property" },
    { label: "right", insertText: "right", detail: "TreeNode.right", kind: "property" },
  ],
};

function resolvePythonMembers(receiverChain: string, fullCode: string): SnippetDef[] {
  if (receiverChain === "heapq") return PYTHON_MEMBER_GROUPS.heapq_mod;
  if (receiverChain === "math") return PYTHON_MEMBER_GROUPS.math_mod;

  const varName = receiverChain.split(".").pop() ?? "";
  if (!varName) return [];

  const escaped = varName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  // Check Python type annotations (e.g. `nums: list[int]`, `s: str`, `head: Optional[ListNode]`)
  const annRegex = new RegExp(
    `\\b${escaped}\\s*:\\s*(?:Optional\\[)?(list|List|str|dict|Dict|set|Set|deque|ListNode|TreeNode)\\b`
  );
  const ann = fullCode.match(annRegex);
  if (ann) {
    const t = ann[1].toLowerCase();
    if (t === "list") return PYTHON_MEMBER_GROUPS.list;
    if (t === "str") return PYTHON_MEMBER_GROUPS.str;
    if (t === "dict") return PYTHON_MEMBER_GROUPS.dict;
    if (t === "set") return PYTHON_MEMBER_GROUPS.set;
    if (t === "deque") return PYTHON_MEMBER_GROUPS.deque;
    if (t === "listnode") return PYTHON_MEMBER_GROUPS.listnode;
    if (t === "treenode") return PYTHON_MEMBER_GROUPS.treenode;
  }

  // Check Python assignments (e.g. `q = deque(...)`, `d = defaultdict(...)`, `seen = set()`, `res = []`, `freq = {}`)
  const assignRegex = new RegExp(
    `\\b${escaped}\\s*=\\s*(deque|defaultdict|Counter|set|dict|list|ListNode|TreeNode|\\[|\\{|"|')`
  );
  const assign = fullCode.match(assignRegex);
  if (assign) {
    const rhs = assign[1];
    if (rhs === "deque") return PYTHON_MEMBER_GROUPS.deque;
    if (rhs === "defaultdict" || rhs === "Counter" || rhs === "dict" || rhs === "{") {
      return PYTHON_MEMBER_GROUPS.dict;
    }
    if (rhs === "set") return PYTHON_MEMBER_GROUPS.set;
    if (rhs === "list" || rhs === "[") return PYTHON_MEMBER_GROUPS.list;
    if (rhs === '"' || rhs === "'") return PYTHON_MEMBER_GROUPS.str;
    if (rhs === "ListNode") return PYTHON_MEMBER_GROUPS.listnode;
    if (rhs === "TreeNode") return PYTHON_MEMBER_GROUPS.treenode;
  }

  if (varName === "next") return PYTHON_MEMBER_GROUPS.listnode;
  if (varName === "left" || varName === "right") return PYTHON_MEMBER_GROUPS.treenode;

  return [];
}

// ==================== REGISTRATION ====================

const TS_DSA_AMBIENT_LIB = `
declare class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val?: number, next?: ListNode | null);
}

declare class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val?: number, left?: TreeNode | null, right?: TreeNode | null);
}
`;

const registeredMonacos = new WeakSet<object>();
let isPracticeModeGetter: () => boolean = () => true;

export function registerInvariaSnippets(
  monaco: Monaco,
  getEnabled: () => boolean
) {
  isPracticeModeGetter = getEnabled;

  if (registeredMonacos.has(monaco)) {
    return;
  }
  registeredMonacos.add(monaco);

  // Give TypeScript IntelliSense awareness of ListNode & TreeNode
  // (monaco.languages.typescript exists at runtime via @monaco-editor/react CDN,
  //  but isn't declared on editor.api.d.ts's narrow Monaco type)
  try {
    const tsLang = (
      monaco.languages as unknown as {
        typescript?: {
          typescriptDefaults?: {
            addExtraLib?: (content: string, filePath?: string) => void;
          };
        };
      }
    ).typescript;
    tsLang?.typescriptDefaults?.addExtraLib?.(
      TS_DSA_AMBIENT_LIB,
      "file:///invaria-dsa-globals.d.ts"
    );
  } catch {
    // Ignore if TS defaults are unavailable
  }

const CPP_STANDALONE: SnippetDef[] = [
  { label: "umap", insertText: "unordered_map<${1:int}, ${2:int}> ${3:mp};", detail: "C++ unordered_map", kind: "snippet" },
  { label: "uset", insertText: "unordered_set<${1:int}> ${2:st};", detail: "C++ unordered_set", kind: "snippet" },
  { label: "vec", insertText: "vector<${1:int}> ${2:v}(${3:n}, ${4:0});", detail: "C++ vector", kind: "snippet" },
  { label: "minheap", insertText: "priority_queue<${1:int}, vector<${1:int}>, greater<${1:int}>> ${2:pq};", detail: "C++ min-heap", kind: "snippet" },
  { label: "maxheap", insertText: "priority_queue<${1:int}> ${2:pq};", detail: "C++ max-heap", kind: "snippet" },
  { label: "sortall", insertText: "sort(${1:v}.begin(), ${1:v}.end());", detail: "Sort vector ascending", kind: "snippet" },
  { label: "fori", insertText: "for (int ${1:i} = 0; ${1:i} < ${2:n}; ++${1:i}) {\n    $0\n}", detail: "Standard for loop", kind: "snippet" },
];

  const langs: Language[] = ["java", "cpp", "typescript", "python"];

  for (const lang of langs) {
    monaco.languages.registerCompletionItemProvider(lang, {
      triggerCharacters: ["."],
      provideCompletionItems(
        model: MonacoModelLike,
        position: MonacoPositionLike
      ) {
        if (!isPracticeModeGetter()) {
          return { suggestions: [] };
        }

        const linePrefix = model.getValueInRange({
          startLineNumber: position.lineNumber,
          startColumn: 1,
          endLineNumber: position.lineNumber,
          endColumn: position.column,
        });

        // Match receiver chain before a dot, e.g. `System.out.pri` -> receiver="System.out"
        const memberMatch = linePrefix.match(/([A-Za-z_][\w.]*)\.(\w*)$/);
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };

        let items: SnippetDef[];
        if (memberMatch) {
          const receiver = memberMatch[1];
          const fullCode = model.getValue();
          if (lang === "java") {
            items = resolveJavaMembers(receiver, fullCode);
          } else if (lang === "cpp") {
            items = [];
          } else if (lang === "python") {
            items = resolvePythonMembers(receiver, fullCode);
          } else {
            items = resolveTsMembers(receiver, fullCode);
          }
        } else {
          items =
            lang === "java"
              ? JAVA_STANDALONE
              : lang === "cpp"
                ? CPP_STANDALONE
                : lang === "python"
                  ? PYTHON_STANDALONE
                  : TS_STANDALONE;
        }

        return {
          suggestions: items.map((s) => {
            const kind =
              s.kind === "method"
                ? monaco.languages.CompletionItemKind.Method
                : s.kind === "property"
                  ? monaco.languages.CompletionItemKind.Property
                  : monaco.languages.CompletionItemKind.Snippet;

            return {
              label: s.label,
              kind,
              insertText: s.insertText,
              insertTextRules:
                monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              detail: s.detail,
              documentation: s.detail,
              sortText: `${memberMatch ? "0" : "1"}_${s.label}`,
              range,
            };
          }),
        };
      },
    });
  }
}
