import type { ExecutionResult, Language } from "@/types/dsa";
import {
  buildCppFiles,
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
  cpp: 54, // C++ (GCC 9.2.0+)
  typescript: 94, // TypeScript (5.x)
  python: 71, // Python (3.x)
};

function buildSingleFileJava(files: Record<string, string>): string {
  // Collect all import lines to the top of the single Main.java file
  const imports = new Set<string>(["import java.util.*;"]);
  const stripImports = (src: string) =>
    src
      .split(/\r?\n/)
      .filter((line) => {
        const trimmed = line.trim();
        if (trimmed.startsWith("import ")) {
          imports.add(trimmed);
          return false;
        }
        return !trimmed.startsWith("package ");
      })
      .join("\n");

  const mainBody = stripImports(files["Main.java"]);
  const solBody = stripImports(files["Solution.java"]).replace(
    /\bpublic\s+class\b/g,
    "class"
  );
  const listNodeBody = stripImports(files["ListNode.java"]).replace(
    /\bpublic\s+class\b/g,
    "class"
  );
  const treeNodeBody = stripImports(files["TreeNode.java"]).replace(
    /\bpublic\s+class\b/g,
    "class"
  );

  return [
    Array.from(imports).join("\n"),
    "",
    mainBody,
    solBody,
    listNodeBody,
    treeNodeBody,
  ].join("\n\n");
}

function buildSingleFilePython(files: Record<string, string>): string {
  const inlineRunner = files["runner.py"]
    .replace(/^import solution\s*$/gm, "")
    .replace(/^from solution import ListNode, TreeNode\s*$/gm, "")
    .replace(
      /with open\("tests\.json", "r", encoding="utf-8"\) as f:\s*\n\s*payload = json\.load\(f\)/,
      `payload = json.loads(${JSON.stringify(files["tests.json"])})`
    )
    .replace(
      /fn = getattr\(solution, fn_name, None\)/,
      "fn = globals().get(fn_name)"
    );

  return `${files["solution.py"]}\n\n${inlineRunner}`;
}

function buildSingleFileTypeScript(
  userCode: string,
  files: Record<string, string>,
  fnName: string
): string {
  const strippedHelpers = files["helpers.ts"].replace(/\bexport\s+/g, "");
  const strippedUser = userCode.replace(/\bexport\s+/g, "");
  const inlineRunner = files["runner.ts"]
    .replace(/^import .*$/gm, "")
    .replace(
      /const payload = JSON\.parse\(fs\.readFileSync\("\.\/tests\.json", "utf8"\)\);/,
      `const payload = ${files["tests.json"]};`
    )
    .replace(
      /const fn = \(sol as Record<string, unknown>\)\[driverMeta\.functionName\];/,
      `const fn: unknown = ${fnName};`
    );

  return `${strippedHelpers}\n\n${strippedUser}\n\n${inlineRunner}`;
}

/**
 * Production-ready Judge0 adapter for Java, TypeScript, and Python.
 * Works with RapidAPI Judge0 CE, ce.judge0.com, or any self-hosted Judge0 instance.
 */
export class Judge0CodeRunner implements CodeRunner {
  readonly provider = "judge0" as const;

  async execute(request: CodeRunnerRequest): Promise<ExecutionResult> {
    const apiUrl = process.env.JUDGE0_API_URL?.replace(/\/$/, "");
    const apiKey = process.env.JUDGE0_API_KEY?.trim();

    if (!apiUrl) {
      return {
        provider: "judge0",
        language: request.language,
        compiled: false,
        compileError: "Code execution service is not configured yet.",
        allPassed: false,
        passedCount: 0,
        totalCount: request.testCases.length,
        totalRuntimeMs: 0,
        results: [],
      };
    }

    let sourceCode = "";
    if (request.language === "java") {
      const files = buildJavaFiles(
        request.code,
        request.testCases,
        request.driverMeta
      );
      sourceCode = buildSingleFileJava(files);
    } else if (request.language === "cpp") {
      const files = buildCppFiles(
        request.code,
        request.testCases,
        request.driverMeta
      );
      sourceCode = files["main.cpp"];
    } else if (request.language === "python") {
      const files = buildPythonFiles(
        request.code,
        request.testCases,
        request.driverMeta
      );
      sourceCode = buildSingleFilePython(files);
    } else {
      const files = buildTypeScriptFiles(
        request.code,
        request.testCases,
        request.driverMeta
      );
      sourceCode = buildSingleFileTypeScript(
        request.code,
        files,
        request.driverMeta.functionName
      );
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (apiKey) {
      headers["X-RapidAPI-Key"] = apiKey;
      try {
        const host = new URL(apiUrl).host;
        if (host.includes("rapidapi.com")) {
          headers["X-RapidAPI-Host"] = host;
        }
      } catch {
        // Ignore URL parse error
      }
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
        compileError: `Execution service returned HTTP ${res.status}`,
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
        runtimeError: data.stderr || stdout || "Unexpected execution output.",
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
