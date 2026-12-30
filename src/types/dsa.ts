export type Language = "java" | "cpp" | "typescript" | "python";

export type Difficulty = "Basic" | "Easy" | "Medium" | "Hard";

export type SolveStatus =
  | "not_started"
  | "in_progress"
  | "solved_solo"
  | "solved_with_hints"
  | "solved_with_ai";

export type AiMode = "intuition" | "invariant" | "dry_run" | "debug" | "quiz" | "free";

export interface ExampleItem {
  input: string;
  output: string;
  explanation?: string;
}

export interface HintItem {
  tier: 1 | 2 | 3;
  title: string;
  content: string;
}

export interface StarterCodeMap {
  java: string;
  cpp?: string;
  typescript: string;
  python: string;
}

export type DriverParamType =
  | "int"
  | "boolean"
  | "string"
  | "int[]"
  | "string[]"
  | "char[]"
  | "int[][]"
  | "char[][]"
  | "string[][]"
  | "ListNode"
  | "ListNodeCycle"
  | "TreeNode";

export type ResultComparisonMode =
  | "exact"
  | "unordered_int_array"
  | "unordered_string_groups";

export interface DriverParam {
  name: string;
  type: DriverParamType;
}

export type DriverMode = "function" | "class_ops";

export interface DriverMethodSpec {
  pythonName?: string;
  params: DriverParamType[];
  returnType: DriverParamType | "void";
}

export interface DriverMeta {
  mode?: DriverMode; // default "function"
  functionName: string;
  pythonFunctionName?: string;
  params: DriverParam[];
  returnType: DriverParamType;
  compareMode?: ResultComparisonMode;
  className?: string;
  constructorParams?: DriverParamType[];
  methods?: Record<string, DriverMethodSpec>;
}

export interface TestCase {
  id: string;
  args: unknown[];
  expected: unknown;
  operations?: string[];
  isHidden?: boolean;
  label?: string;
}

export interface TestCaseResult {
  id: string;
  label: string;
  isHidden: boolean;
  passed: boolean;
  inputDisplay: string;
  expected: unknown;
  actual: unknown;
  stdout?: string;
  error?: string;
  runtimeMs: number;
}

export interface ExecutionResult {
  provider: "local" | "judge0" | "remote";
  language: Language;
  compiled: boolean;
  compileError?: string;
  runtimeError?: string;
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  totalRuntimeMs: number;
  results: TestCaseResult[];
  coldStartPending?: boolean;
}

export interface AdjacentProblemLink {
  slug: string;
  title: string;
  difficulty: string;
  leetcodeNumber: number | null;
  patternSlug: string;
  patternName: string;
  isDifferentPattern: boolean;
}
