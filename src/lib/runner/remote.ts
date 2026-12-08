import type { ExecutionResult } from "@/types/dsa";
import type { CodeRunner, CodeRunnerRequest } from "./types";

/**
 * Delegates code execution to a remote Invaria Docker instance (e.g. Render)
 * so a serverless frontend (e.g. Vercel) can execute Java, TypeScript, and Python
 * without requiring local compilers or paid Judge0 plans.
 */
export class RemoteCodeRunner implements CodeRunner {
  readonly provider = "remote" as const;

  async execute(request: CodeRunnerRequest): Promise<ExecutionResult> {
    const baseUrl = process.env.REMOTE_RUNNER_URL?.trim().replace(/\/+$/, "");
    const secret = process.env.REMOTE_RUNNER_SECRET?.trim();

    if (!baseUrl || !secret) {
      return {
        provider: this.provider,
        language: request.language,
        compiled: false,
        runtimeError: "Remote code execution service is not configured.",
        allPassed: false,
        passedCount: 0,
        totalCount: request.testCases.length,
        totalRuntimeMs: 0,
        results: [],
      };
    }

    try {
      const response = await fetch(`${baseUrl}/api/runner/execute`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-runner-secret": secret,
        },
        body: JSON.stringify({
          language: request.language,
          code: request.code,
          testCases: request.testCases,
          driverMeta: request.driverMeta,
          timeoutMs: request.timeoutMs,
        }),
        // Allow up to 55s for Render free-tier cold start + compile/run
        signal: AbortSignal.timeout(55_000),
      });

      if (!response.ok) {
        const isColdStartOrGateway =
          response.status === 502 ||
          response.status === 503 ||
          response.status === 504;

        let detail = isColdStartOrGateway
          ? "Code runner is waking up — please click Run again in a few seconds."
          : `Remote code runner returned status ${response.status}.`;

        if (!isColdStartOrGateway) {
          try {
            const errBody = (await response.json()) as { error?: string };
            if (errBody?.error) detail = errBody.error;
          } catch {
            // ignore non-JSON error body
          }
        }

        return {
          provider: this.provider,
          language: request.language,
          compiled: false,
          runtimeError: detail,
          allPassed: false,
          passedCount: 0,
          totalCount: request.testCases.length,
          totalRuntimeMs: 0,
          results: [],
        };
      }

      const result = (await response.json()) as ExecutionResult;
      return {
        ...result,
        provider: this.provider,
      };
    } catch (err) {
      const isTimeout =
        err instanceof Error &&
        (err.name === "TimeoutError" || err.name === "AbortError");

      return {
        provider: this.provider,
        language: request.language,
        compiled: false,
        runtimeError: isTimeout
          ? "Code runner took too long to wake up — please click Run again in a few seconds."
          : "Could not reach the remote code runner. Please try again.",
        allPassed: false,
        passedCount: 0,
        totalCount: request.testCases.length,
        totalRuntimeMs: 0,
        results: [],
      };
    }
  }
}
