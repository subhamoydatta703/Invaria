import type { ExecutionResult, Language } from "@/types/dsa";
import {
  buildJavaFiles,
  buildPythonFiles,
  buildTypeScriptFiles,
} from "./harnesses";
import {
  type CodeRunner,
  type CodeRunnerRequest,
  RESULT_END_MARKER,
  RESULT_START_MARKER,
  compareOutputs,
  formatInputDisplay,
} from "./types";

const JUDGE0_LANGUAGE_IDS: Record<Language, number> = {
  java: 91, // Java (JDK 17+)
  typescript: 94, // TypeScript
  python: 71, // Python 3
};

/**
 * Production-ready Judge0 adapter.
 * Switch CODE_RUNNER_PROVIDER=judge0 and set JUDGE0_API_URL / JUDGE0_API_KEY
 * when deploying Invaria publicly.
 */
export class Judge0CodeRunner implements CodeRunner {
  readonly provider = "judge0" as const;

  async execute(request: CodeRunnerRequest): Promise<ExecutionResult> {
    const apiUrl = process.env.JUDGE0_API_URL?.replace(/\/$/, "");
    const apiKey = process.env.JUDGE0_API_KEY;

    if (!apiUrl) {
      return {
        provider: "judge0",
        language: request.language,
        compiled: false,
        compileError:
          "JUDGE0_API_URL is not configured. Set CODE_RUNNER_PROVIDER=local for local execution or configure Judge0 credentials.",
        allPassed: false,
        passedCount: 0,
        totalCount: request.testCases.length,
        totalRuntimeMs: 0,
        results: [],
      };
    }

    // Build single-file source bundle for Judge0 submission
    let sourceCode = "";
    if (request.language === "java") {
      const files = buildJavaFiles(
        request.code,
        request.testCases,
        request.driverMeta
      );
      sourceCode = [
        files["Main.java"],
        files["Solution.java"].replace(/\bpublic\s+class\b/, "class"),
        files["ListNode.java"].replace(/\bpublic\s+class\b/, "class"),
        files["TreeNode.java"].replace(/\bpublic\s+class\b/, "class"),
      ].join("\n\n");
    } else if (request.language === "python") {
      const files = buildPythonFiles(
        request.code,
        request.testCases,
        request.driverMeta
      );
      sourceCode = `${files["solution.py"]}\n\n# Inline test payload\nimport json\npayload = ${files["tests.json"]}\n`;
    } else {
      const files = buildTypeScriptFiles(
        request.code,
        request.testCases,
        request.driverMeta
      );
      sourceCode = `${files["helpers.ts"]}\n${request.code}\n`;
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (apiKey) {
      headers["X-RapidAPI-Key"] = apiKey;
    }

    const res = await fetch(
      `${apiUrl}/submissions?base64_encoded=false&wait=true`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          language_id: JUDGE0_LANGUAGE_IDS[request.language],
          source_code: sourceCode,
        }),
      }
    );

    if (!res.ok) {
      return {
        provider: "judge0",
        language: request.language,
        compiled: false,
        compileError: `Judge0 API returned HTTP ${res.status}`,
        allPassed: false,
        passedCount: 0,
        totalCount: request.testCases.length,
        totalRuntimeMs: 0,
        results: [],
      };
    }

    const data = (await res.json()) as {
      stdout?: string | null;
      stderr?: string | null;
      compile_output?: string | null;
    };

    if (data.compile_output) {
      return {
        provider: "judge0",
        language: request.language,
        compiled: false,
        compileError: data.compile_output,
        allPassed: false,
        passedCount: 0,
        totalCount: request.testCases.length,
        totalRuntimeMs: 0,
        results: [],
      };
    }

    const stdout = data.stdout || "";
    const startIdx = stdout.indexOf(RESULT_START_MARKER);
    const endIdx = stdout.indexOf(RESULT_END_MARKER);
    if (startIdx === -1 || endIdx === -1) {
      return {
        provider: "judge0",
        language: request.language,
        compiled: true,
        runtimeError: data.stderr || stdout || "Unexpected Judge0 output.",
        allPassed: false,
        passedCount: 0,
        totalCount: request.testCases.length,
        totalRuntimeMs: 0,
        results: [],
      };
    }

    const parsed = JSON.parse(
      stdout.slice(startIdx + RESULT_START_MARKER.length, endIdx).trim()
    ) as Array<{
      id: string;
      actual: unknown;
      stdout?: string;
      error?: string | null;
      runtimeMs: number;
    }>;

    const rowById = new Map(parsed.map((r) => [r.id, r]));
    let totalRuntimeMs = 0;
    const results = request.testCases.map((tc, idx) => {
      const row = rowById.get(tc.id);
      totalRuntimeMs += row?.runtimeMs ?? 0;
      const passed =
        !row?.error &&
        row !== undefined &&
        compareOutputs(row.actual, tc.expected, request.driverMeta.compareMode);
      return {
        id: tc.id,
        label: tc.label || `Case ${idx + 1}`,
        isHidden: Boolean(tc.isHidden),
        passed,
        inputDisplay: formatInputDisplay(tc.args, request.driverMeta),
        expected: tc.expected,
        actual: row?.actual ?? null,
        stdout: row?.stdout?.trim() || undefined,
        error: row?.error || undefined,
        runtimeMs: row?.runtimeMs ?? 0,
      };
    });

    const passedCount = results.filter((r) => r.passed).length;

    return {
      provider: "judge0",
      language: request.language,
      compiled: true,
      allPassed: passedCount === results.length && results.length > 0,
      passedCount,
      totalCount: results.length,
      totalRuntimeMs,
      results,
    };
  }
}
