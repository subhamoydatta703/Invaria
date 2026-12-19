import type { ExecutionResult } from "@/types/dsa";
import type { CodeRunner, CodeRunnerRequest } from "./types";

// Total time budget for reaching the remote runner (must stay under the
// /api/execute route's maxDuration of 60s on Vercel).
const TOTAL_BUDGET_MS = 52_000;
const RETRY_DELAYS_MS = [1500, 2500, 4000, 5000];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function isRetryableStatus(status: number): boolean {
  // Render's proxy returns these while a free-tier container is spinning up,
  // restarting, or mid-deploy.
  return status === 502 || status === 503 || status === 504;
}

/**
 * Delegates code execution to a remote Invaria Docker instance (e.g. Render)
 * so a serverless frontend (e.g. Vercel) can execute Java, TypeScript, and Python
 * without requiring local compilers or paid Judge0 plans.
 *
 * Automatically retries while the remote container is waking up so the user
 * does not have to click Run again.
 */
export class RemoteCodeRunner implements CodeRunner {
  readonly provider = "remote" as const;

  private failure(
    request: CodeRunnerRequest,
    runtimeError: string
  ): ExecutionResult {
    return {
      provider: this.provider,
      language: request.language,
      compiled: false,
      runtimeError,
      allPassed: false,
      passedCount: 0,
      totalCount: request.testCases.length,
      totalRuntimeMs: 0,
      results: [],
    };
  }

  async execute(request: CodeRunnerRequest): Promise<ExecutionResult> {
    const baseUrl = process.env.REMOTE_RUNNER_URL?.trim().replace(/\/+$/, "");
    const secret = process.env.REMOTE_RUNNER_SECRET?.trim();

    if (!baseUrl || !secret) {
      return this.failure(
        request,
        "Remote code execution service is not configured."
      );
    }

    const body = JSON.stringify({
      language: request.language,
      code: request.code,
      testCases: request.testCases,
      driverMeta: request.driverMeta,
      timeoutMs: request.timeoutMs,
    });

    const deadline = Date.now() + TOTAL_BUDGET_MS;
    let attempt = 0;
    let lastWasColdStart = false;

    while (true) {
      const remaining = deadline - Date.now();
      if (remaining < 2_000) break;

      try {
        const response = await fetch(`${baseUrl}/api/runner/execute`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-runner-secret": secret,
          },
          body,
          signal: AbortSignal.timeout(remaining),
        });

        if (response.ok) {
          const result = (await response.json()) as ExecutionResult;
          return { ...result, provider: this.provider };
        }

        if (!isRetryableStatus(response.status)) {
          let detail = `Remote code runner returned status ${response.status}.`;
          try {
            const errBody = (await response.json()) as { error?: string };
            if (errBody?.error) detail = errBody.error;
          } catch {
            // ignore non-JSON error body
          }
          return this.failure(request, detail);
        }

        lastWasColdStart = true;
      } catch (err) {
        const isTimeout =
          err instanceof Error &&
          (err.name === "TimeoutError" || err.name === "AbortError");
        if (isTimeout) {
          return this.failure(
            request,
            "Code runner took too long to respond. Please try again in a few seconds."
          );
        }
        // Connection reset / refused while the container restarts: retry
        lastWasColdStart = true;
      }

      const delay =
        RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)];
      attempt++;
      if (deadline - Date.now() <= delay + 2_000) break;
      await sleep(delay);
    }

    return this.failure(
      request,
      lastWasColdStart
        ? "Code runner is still starting up. Please run again in a few seconds."
        : "Could not reach the remote code runner. Please try again."
    );
  }
}
