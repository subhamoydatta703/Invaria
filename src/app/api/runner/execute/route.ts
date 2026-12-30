import { createHash, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { LocalCodeRunner } from "@/lib/runner/local";
import type { DriverMeta, Language, TestCase } from "@/types/dsa";

export const runtime = "nodejs";

const MAX_QUEUED_JOBS = 8;

type RunnerQueueState = {
  tail: Promise<void>;
  pending: number;
};

const globalQueue = globalThis as unknown as {
  __invariaRunnerQueue?: RunnerQueueState;
};

function getQueueState(): RunnerQueueState {
  if (!globalQueue.__invariaRunnerQueue) {
    globalQueue.__invariaRunnerQueue = {
      tail: Promise.resolve(),
      pending: 0,
    };
  }
  return globalQueue.__invariaRunnerQueue;
}

/**
 * Serializes code executions inside the runner container (concurrency = 1)
 * so overlapping Run/Submit requests never spawn parallel JVMs and OOM
 * a 512 MB Render container.
 */
async function withExecutionLock<T>(fn: () => Promise<T>): Promise<T> {
  const queue = getQueueState();
  if (queue.pending >= MAX_QUEUED_JOBS) {
    throw new Error("RUNNER_BUSY");
  }

  queue.pending++;
  const prev = queue.tail;
  let release!: () => void;
  queue.tail = new Promise<void>((resolve) => {
    release = resolve;
  });

  await prev;
  try {
    return await fn();
  } finally {
    queue.pending--;
    release();
  }
}

function verifyRunnerSecret(provided: string | null, expected: string): boolean {
  if (!provided) return false;
  const a = createHash("sha256").update(provided).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

/**
 * Internal server-to-server code execution endpoint for hybrid deployments
 * (e.g. Vercel frontend delegating Java/TS/Python execution to Render Docker).
 * Disabled unless REMOTE_RUNNER_SECRET is configured on this server.
 */
export async function POST(req: Request) {
  const expectedSecret = process.env.REMOTE_RUNNER_SECRET?.trim();
  if (!expectedSecret) {
    return NextResponse.json(
      { error: "Remote runner endpoint is not enabled." },
      { status: 503 }
    );
  }

  const providedSecret = req.headers.get("x-runner-secret");
  if (!verifyRunnerSecret(providedSecret, expectedSecret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      language?: Language;
      code?: string;
      testCases?: TestCase[];
      driverMeta?: DriverMeta;
      timeoutMs?: number;
    };

    const { language, code, testCases, driverMeta, timeoutMs } = body;

    if (
      !language ||
      !["java", "cpp", "typescript", "python"].includes(language) ||
      typeof code !== "string" ||
      !Array.isArray(testCases) ||
      !driverMeta
    ) {
      return NextResponse.json(
        { error: "Invalid execution payload." },
        { status: 400 }
      );
    }

    if (code.length > 100_000 || testCases.length > 100) {
      return NextResponse.json(
        { error: "Execution payload exceeds size limits." },
        { status: 413 }
      );
    }

    const runner = new LocalCodeRunner();
    const result = await withExecutionLock(() =>
      runner.execute({
        language,
        code,
        testCases,
        driverMeta,
        timeoutMs:
          typeof timeoutMs === "number"
            ? Math.min(Math.max(timeoutMs, 1000), 15_000)
            : undefined,
      })
    );

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof Error && err.message === "RUNNER_BUSY") {
      return NextResponse.json(
        { error: "Code runner is busy — please try again in a few seconds." },
        { status: 429 }
      );
    }
    console.error("Remote runner execution error:", err);
    return NextResponse.json(
      { error: "Code execution failed." },
      { status: 500 }
    );
  }
}
