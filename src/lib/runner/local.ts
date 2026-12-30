import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { ExecutionResult, TestCaseResult } from "@/types/dsa";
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

interface SpawnOutput {
  code: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
}

function runProcess(
  command: string,
  args: string[],
  cwd: string,
  timeoutMs: number
): Promise<SpawnOutput> {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd,
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, timeoutMs);

    child.stdout.on("data", (chunk: Buffer) => {
      stdout += chunk.toString("utf8");
    });

    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString("utf8");
    });

    child.on("error", (err) => {
      clearTimeout(timer);
      resolve({
        code: -1,
        stdout,
        stderr: stderr ? `${stderr}\n${err.message}` : err.message,
        timedOut: false,
      });
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr, timedOut });
    });
  });
}

interface RawHarnessRow {
  id: string;
  actual: unknown;
  stdout?: string;
  error?: string | null;
  runtimeMs: number;
}

function parseHarnessOutput(stdout: string): RawHarnessRow[] | null {
  const startIdx = stdout.indexOf(RESULT_START_MARKER);
  const endIdx = stdout.indexOf(RESULT_END_MARKER);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    return null;
  }
  const jsonText = stdout
    .slice(startIdx + RESULT_START_MARKER.length, endIdx)
    .trim();
  try {
    return JSON.parse(jsonText) as RawHarnessRow[];
  } catch {
    return null;
  }
}

export class LocalCodeRunner implements CodeRunner {
  readonly provider = "local" as const;

  async execute(request: CodeRunnerRequest): Promise<ExecutionResult> {
    const timeoutMs = request.timeoutMs ?? 8000;
    const tempDir = path.join(
      os.tmpdir(),
      `invaria-run-${crypto.randomUUID()}`
    );

    try {
      await fs.mkdir(tempDir, { recursive: true });

      const javaBin = process.env.JAVA_BIN || "java";
      const javacBin = process.env.JAVAC_BIN || "javac";
      const gppBin = process.env.GPP_BIN || "g++";
      const pythonBin = process.env.PYTHON_BIN || "python";
      const nodeBin = process.env.NODE_BIN || "node";

      let runRes: SpawnOutput;

      if (request.language === "java") {
        const files = buildJavaFiles(
          request.code,
          request.testCases,
          request.driverMeta
        );
        await Promise.all(
          Object.entries(files).map(([name, content]) =>
            fs.writeFile(path.join(tempDir, name), content, "utf8")
          )
        );

        const javaSourceFiles = Object.keys(files).filter((f) =>
          f.endsWith(".java")
        );
        const compileTimeoutMs = Math.max(timeoutMs, 25_000);
        const compileRes = await runProcess(
          javacBin,
          [
            "-J-Xms24m",
            "-J-Xmx160m",
            "-J-XX:MaxMetaspaceSize=96m",
            "-J-XX:TieredStopAtLevel=1",
            "-J-XX:+UseSerialGC",
            ...javaSourceFiles,
          ],
          tempDir,
          compileTimeoutMs
        );

        if (compileRes.timedOut || compileRes.code !== 0) {
          return {
            provider: "local",
            language: "java",
            compiled: false,
            compileError: compileRes.timedOut
              ? "Java compilation timed out."
              : compileRes.stderr.trim() || "Java compilation failed.",
            allPassed: false,
            passedCount: 0,
            totalCount: request.testCases.length,
            totalRuntimeMs: 0,
            results: [],
          };
        }

        runRes = await runProcess(
          javaBin,
          [
            "-Xms16m",
            "-Xmx128m",
            "-XX:MaxMetaspaceSize=64m",
            "-XX:TieredStopAtLevel=1",
            "-XX:+UseSerialGC",
            "-cp",
            ".",
            "Main",
          ],
          tempDir,
          timeoutMs
        );
      } else if (request.language === "cpp") {
        const files = buildCppFiles(
          request.code,
          request.testCases,
          request.driverMeta
        );
        await Promise.all(
          Object.entries(files).map(([name, content]) =>
            fs.writeFile(path.join(tempDir, name), content, "utf8")
          )
        );

        const compileTimeoutMs = Math.max(timeoutMs, 20_000);
        const compileRes = await runProcess(
          gppBin,
          ["-std=c++20", "-O1", "-o", "main", "main.cpp"],
          tempDir,
          compileTimeoutMs
        );

        if (compileRes.timedOut || compileRes.code !== 0) {
          return {
            provider: "local",
            language: "cpp",
            compiled: false,
            compileError: compileRes.timedOut
              ? "C++ compilation timed out."
              : compileRes.stderr.trim() || "C++ compilation failed.",
            allPassed: false,
            passedCount: 0,
            totalCount: request.testCases.length,
            totalRuntimeMs: 0,
            results: [],
          };
        }

        runRes = await runProcess(
          path.join(tempDir, "main"),
          [],
          tempDir,
          timeoutMs
        );
      } else if (request.language === "typescript") {
        const files = buildTypeScriptFiles(
          request.code,
          request.testCases,
          request.driverMeta
        );
        await Promise.all(
          Object.entries(files).map(([name, content]) =>
            fs.writeFile(path.join(tempDir, name), content, "utf8")
          )
        );

        runRes = await runProcess(
          nodeBin,
          ["--experimental-strip-types", "--no-warnings", "runner.ts"],
          tempDir,
          timeoutMs
        );
      } else {
        const files = buildPythonFiles(
          request.code,
          request.testCases,
          request.driverMeta
        );
        await Promise.all(
          Object.entries(files).map(([name, content]) =>
            fs.writeFile(path.join(tempDir, name), content, "utf8")
          )
        );

        runRes = await runProcess(pythonBin, ["runner.py"], tempDir, timeoutMs);
      }

      if (runRes.timedOut) {
        return {
          provider: "local",
          language: request.language,
          compiled: true,
          runtimeError: `Execution timed out after ${timeoutMs}ms (possible infinite loop).`,
          allPassed: false,
          passedCount: 0,
          totalCount: request.testCases.length,
          totalRuntimeMs: timeoutMs,
          results: [],
        };
      }

      const rawRows = parseHarnessOutput(runRes.stdout);
      if (!rawRows) {
        const isCompiledLang =
          request.language === "java" || request.language === "cpp";
        return {
          provider: "local",
          language: request.language,
          compiled: isCompiledLang,
          compileError: !isCompiledLang
            ? runRes.stderr.trim() || runRes.stdout.trim() || "Execution failed."
            : undefined,
          runtimeError: isCompiledLang
            ? runRes.stderr.trim() || runRes.stdout.trim() || "Runtime failure."
            : undefined,
          allPassed: false,
          passedCount: 0,
          totalCount: request.testCases.length,
          totalRuntimeMs: 0,
          results: [],
        };
      }

      const rowById = new Map(rawRows.map((r) => [r.id, r]));
      let totalRuntimeMs = 0;
      const results: TestCaseResult[] = request.testCases.map((tc, idx) => {
        const row = rowById.get(tc.id);
        const runtimeMs = row?.runtimeMs ?? 0;
        totalRuntimeMs += runtimeMs;
        const hasError = Boolean(row?.error);
        const passed =
          !hasError &&
          row !== undefined &&
          compareOutputs(row.actual, tc.expected, request.driverMeta.compareMode);

        return {
          id: tc.id,
          label: tc.label || `Case ${idx + 1}`,
          isHidden: Boolean(tc.isHidden),
          passed,
          inputDisplay: formatInputDisplay(
            tc.args,
            request.driverMeta,
            tc.operations
          ),
          expected: tc.expected,
          actual: row?.actual ?? null,
          stdout: row?.stdout?.trim() || undefined,
          error: row?.error || undefined,
          runtimeMs,
        };
      });

      const passedCount = results.filter((r) => r.passed).length;
      const roundedTotalRuntimeMs =
        totalRuntimeMs > 0
          ? Math.max(0.01, Math.round(totalRuntimeMs * 100) / 100)
          : 0;

      return {
        provider: "local",
        language: request.language,
        compiled: true,
        allPassed: passedCount === results.length && results.length > 0,
        passedCount,
        totalCount: results.length,
        totalRuntimeMs: roundedTotalRuntimeMs,
        results,
      };
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    }
  }
}

export interface RuntimeStatus {
  name: string;
  available: boolean;
  version: string;
}

const RUNTIME_CACHE_TTL_MS = 5 * 60_000;

const globalRuntimeCache = globalThis as unknown as {
  __invariaRuntimesCache?: {
    expiresAt: number;
    value: RuntimeStatus[];
  };
};

export async function detectLocalRuntimes(): Promise<RuntimeStatus[]> {
  const cached = globalRuntimeCache.__invariaRuntimesCache;
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const checks: Array<{ name: string; cmd: string; args: string[] }> = [
    {
      name: "Java (javac)",
      cmd: process.env.JAVAC_BIN || "javac",
      args: ["-J-Xmx64m", "-J-XX:TieredStopAtLevel=1", "-J-XX:+UseSerialGC", "-version"],
    },
    {
      name: "Java (java)",
      cmd: process.env.JAVA_BIN || "java",
      args: ["-Xmx64m", "-XX:TieredStopAtLevel=1", "-XX:+UseSerialGC", "-version"],
    },
    { name: "C++ (g++)", cmd: process.env.GPP_BIN || "g++", args: ["--version"] },
    { name: "Python", cmd: process.env.PYTHON_BIN || "python", args: ["--version"] },
    { name: "Node.js (TS)", cmd: process.env.NODE_BIN || "node", args: ["-v"] },
  ];

  // Run sequentially to avoid spawning multiple JVMs simultaneously on 512 MB containers
  const cwd = os.tmpdir();
  const value: RuntimeStatus[] = [];
  for (const c of checks) {
    const res = await runProcess(c.cmd, c.args, cwd, 3000);
    const raw = (res.stdout || res.stderr).trim().split(/\r?\n/)[0] || "";
    value.push({
      name: c.name,
      available: res.code === 0,
      version: res.code === 0 ? raw : "Not detected",
    });
  }

  globalRuntimeCache.__invariaRuntimesCache = {
    expiresAt: Date.now() + RUNTIME_CACHE_TTL_MS,
    value,
  };

  return value;
}
