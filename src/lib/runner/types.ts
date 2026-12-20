import type {
  DriverMeta,
  ExecutionResult,
  Language,
  ResultComparisonMode,
  TestCase,
} from "@/types/dsa";

export interface CodeRunnerRequest {
  language: Language;
  code: string;
  testCases: TestCase[];
  driverMeta: DriverMeta;
  timeoutMs?: number;
}

export interface CodeRunner {
  readonly provider: "local" | "judge0" | "remote";
  execute(request: CodeRunnerRequest): Promise<ExecutionResult>;
}

export const RESULT_START_MARKER = "__INVARIA_RESULT_START__";
export const RESULT_END_MARKER = "__INVARIA_RESULT_END__";

export function compareOutputs(
  actual: unknown,
  expected: unknown,
  mode: ResultComparisonMode = "exact"
): boolean {
  if (mode === "unordered_int_array") {
    if (!Array.isArray(actual) || !Array.isArray(expected)) return false;
    if (actual.length !== expected.length) return false;
    const a = [...actual].map(Number).sort((x, y) => x - y);
    const b = [...expected].map(Number).sort((x, y) => x - y);
    return a.every((v, i) => v === b[i]);
  }

  if (mode === "unordered_string_groups") {
    if (!Array.isArray(actual) || !Array.isArray(expected)) return false;
    if (actual.length !== expected.length) return false;
    const norm = (groups: unknown[]) =>
      groups
        .map((g) => (Array.isArray(g) ? [...g].map(String).sort().join("\u0001") : ""))
        .sort();
    const a = norm(actual);
    const b = norm(expected);
    return a.every((v, i) => v === b[i]);
  }

  return deepEqual(actual, expected);
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, idx) => deepEqual(item, b[idx]));
  }
  if (typeof a === "object" && typeof b === "object") {
    const keysA = Object.keys(a as Record<string, unknown>);
    const keysB = Object.keys(b as Record<string, unknown>);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((k) =>
      deepEqual(
        (a as Record<string, unknown>)[k],
        (b as Record<string, unknown>)[k]
      )
    );
  }
  return false;
}

export function formatInputDisplay(
  args: unknown[],
  driverMeta: DriverMeta,
  operations?: string[]
): string {
  if (driverMeta.mode === "class_ops" && Array.isArray(operations)) {
    return operations
      .map((op, i) => {
        const callArgs = Array.isArray(args[i]) ? (args[i] as unknown[]) : [];
        return `${op}(${callArgs.map((a) => JSON.stringify(a)).join(", ")})`;
      })
      .join(" → ");
  }
  return driverMeta.params
    .map((param, idx) => `${param.name} = ${JSON.stringify(args[idx])}`)
    .join(", ");
}
