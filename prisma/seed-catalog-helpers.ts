import type {
  Difficulty,
  DriverMeta,
  DriverParamType,
  ExampleItem,
  HintItem,
  StarterCodeMap,
  TestCase,
} from "../src/types/dsa";

export interface CatalogProblem {
  slug: string;
  patternSlug: string;
  subPattern: string;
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

function javaParamType(t: DriverParamType): string {
  switch (t) {
    case "int":
      return "int";
    case "boolean":
      return "boolean";
    case "string":
      return "String";
    case "int[]":
      return "int[]";
    case "string[]":
      return "String[]";
    case "char[]":
      return "char[]";
    case "int[][]":
      return "int[][]";
    case "char[][]":
      return "char[][]";
    case "string[][]":
      return "List<List<String>>";
    case "ListNode":
    case "ListNodeCycle":
      return "ListNode";
    case "TreeNode":
      return "TreeNode";
  }
}

function javaReturnDefault(t: DriverParamType): string {
  switch (t) {
    case "int":
      return "0";
    case "boolean":
      return "false";
    case "string":
      return '""';
    case "int[]":
      return "new int[]{}";
    case "string[]":
      return "new String[]{}";
    case "char[]":
      return "new char[]{}";
    case "int[][]":
      return "new int[][]{}";
    case "char[][]":
      return "new char[][]{}";
    case "string[][]":
      return "new ArrayList<>()";
    case "ListNode":
    case "ListNodeCycle":
    case "TreeNode":
      return "null";
  }
}

function tsType(t: DriverParamType): string {
  switch (t) {
    case "int":
      return "number";
    case "boolean":
      return "boolean";
    case "string":
      return "string";
    case "int[]":
      return "number[]";
    case "string[]":
    case "char[]":
      return "string[]";
    case "int[][]":
      return "number[][]";
    case "char[][]":
    case "string[][]":
      return "string[][]";
    case "ListNode":
    case "ListNodeCycle":
      return "ListNode | null";
    case "TreeNode":
      return "TreeNode | null";
  }
}

function tsDefault(t: DriverParamType): string {
  switch (t) {
    case "int":
      return "0";
    case "boolean":
      return "false";
    case "string":
      return '""';
    case "int[]":
    case "string[]":
    case "char[]":
    case "int[][]":
    case "char[][]":
    case "string[][]":
      return "[]";
    case "ListNode":
    case "ListNodeCycle":
    case "TreeNode":
      return "null";
  }
}

function pyType(t: DriverParamType): string {
  switch (t) {
    case "int":
      return "int";
    case "boolean":
      return "bool";
    case "string":
      return "str";
    case "int[]":
      return "list[int]";
    case "string[]":
    case "char[]":
      return "list[str]";
    case "int[][]":
      return "list[list[int]]";
    case "char[][]":
    case "string[][]":
      return "list[list[str]]";
    case "ListNode":
    case "ListNodeCycle":
      return "Optional[ListNode]";
    case "TreeNode":
      return "Optional[TreeNode]";
  }
}

function pyDefault(t: DriverParamType): string {
  switch (t) {
    case "int":
      return "0";
    case "boolean":
      return "False";
    case "string":
      return '""';
    case "int[]":
    case "string[]":
    case "char[]":
    case "int[][]":
    case "char[][]":
    case "string[][]":
      return "[]";
    case "ListNode":
    case "ListNodeCycle":
    case "TreeNode":
      return "None";
  }
}

export function generateStarterCode(meta: DriverMeta): StarterCodeMap {
  const jParams = meta.params
    .map((p) => `${javaParamType(p.type)} ${p.name}`)
    .join(", ");
  const jRet =
    meta.returnType === "int[][]" && meta.functionName === "levelOrder"
      ? "List<List<Integer>>"
      : javaParamType(meta.returnType);
  const jDef =
    meta.returnType === "int[][]" && meta.functionName === "levelOrder"
      ? "new ArrayList<>()"
      : javaReturnDefault(meta.returnType);

  const tsParams = meta.params
    .map((p) => `${p.name}: ${tsType(p.type)}`)
    .join(", ");
  const pyFn = meta.pythonFunctionName || meta.functionName;
  const pyParams = meta.params
    .map((p) => `${p.name}: ${pyType(p.type)}`)
    .join(", ");

  return {
    java: `import java.util.*;

class Solution {
    public ${jRet} ${meta.functionName}(${jParams}) {
        // Write your solution here
        return ${jDef};
    }
}`,
    typescript: `export function ${meta.functionName}(${tsParams}): ${tsType(meta.returnType)} {
  // Write your solution here
  return ${tsDefault(meta.returnType)};
}`,
    python: `def ${pyFn}(${pyParams}) -> ${pyType(meta.returnType)}:
    # Write your solution here
    return ${pyDefault(meta.returnType)}`,
  };
}

export interface CompactProblemInput {
  slug: string;
  patternSlug: string;
  subPattern: string;
  lc: number;
  lcSlug?: string;
  title: string;
  difficulty: Difficulty;
  order: number;
  twin: string;
  statement: string;
  constraints: string[];
  examples: ExampleItem[];
  hints: [string, string, string];
  driverMeta: DriverMeta;
  tests: Array<{ label: string; args: unknown[]; expected: unknown; hidden?: boolean }>;
  time: string;
  space: string;
  summary: string;
  starterCode?: StarterCodeMap;
}

function buildExampleExplanation(
  input: CompactProblemInput,
  ex: ExampleItem,
  idx: number
): string {
  if (ex.explanation && ex.explanation.trim().length > 0) {
    return ex.explanation.trim();
  }
  const paramNames = input.driverMeta.params.map((p) => p.name).join(", ");
  return `Given ${ex.input}, evaluating the ${input.subPattern.toLowerCase()} condition across (${paramNames}) yields ${ex.output} (Example ${idx + 1}).`;
}

export function makeProblem(input: CompactProblemInput): CatalogProblem {
  // Ensure every problem has at least 2 concrete examples with Input, Output & Explanation
  const baseExamples: ExampleItem[] = [...input.examples];
  if (baseExamples.length < 2 && input.tests.length >= 2) {
    for (const tc of input.tests) {
      if (baseExamples.length >= 2) break;
      const formattedInput = input.driverMeta.params
        .map((p, i) => `${p.name} = ${JSON.stringify(tc.args[i])}`)
        .join(", ");
      const formattedOutput = JSON.stringify(tc.expected);
      const alreadyExists = baseExamples.some(
        (e) =>
          e.input.replace(/\s+/g, "") === formattedInput.replace(/\s+/g, "")
      );
      if (!alreadyExists) {
        baseExamples.push({
          input: formattedInput,
          output: formattedOutput,
          explanation: `For the "${tc.label}" case (${formattedInput}), the expected valid result is ${formattedOutput}.`,
        });
      }
    }
  }

  const enrichedExamples: ExampleItem[] = baseExamples.map((ex, idx) => ({
    ...ex,
    explanation: buildExampleExplanation(input, ex, idx),
  }));

  return {
    slug: input.slug,
    patternSlug: input.patternSlug,
    subPattern: input.subPattern,
    leetcodeNumber: input.lc,
    leetcodeUrl: `https://leetcode.com/problems/${input.lcSlug || input.slug}/`,
    title: input.title,
    difficulty: input.difficulty,
    orderInPattern: input.order,
    twinProblemSlug: input.twin,
    statementMd: input.statement,
    constraints: input.constraints,
    examples: enrichedExamples,
    hints: [
      { tier: 1, title: "Pattern Nudge", content: input.hints[0] },
      { tier: 2, title: "Key Invariant", content: input.hints[1] },
      { tier: 3, title: "Step-by-Step Approach", content: input.hints[2] },
    ],
    starterCode: input.starterCode ?? generateStarterCode(input.driverMeta),
    testCases: input.tests.map((t, idx) => ({
      id: `t${idx + 1}`,
      label: t.label,
      args: t.args,
      expected: t.expected,
      isHidden: Boolean(t.hidden),
    })),
    driverMeta: input.driverMeta,
    timeComplexity: input.time,
    spaceComplexity: input.space,
    approachSummary: input.summary,
  };
}
