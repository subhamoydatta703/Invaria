import { createHash, timingSafeEqual } from "node:crypto";
import { LocalCodeRunner } from "../src/lib/runner/local";
import type { DriverMeta, Language, TestCase } from "../src/types/dsa";

const PORT = Number(process.env.PORT || 3000);
const HOST = "0.0.0.0";
const MAX_BODY_BYTES = 256 * 1024;
const MAX_QUEUED_JOBS = 8;

const runner = new LocalCodeRunner();

let queueTail: Promise<void> = Promise.resolve();
let queuePending = 0;

/**
 * Serializes code executions inside the runner container (concurrency = 1)
 * so overlapping Run/Submit requests never spawn parallel JVMs and OOM
 * a 512 MB Render container.
 */
async function withExecutionLock<T>(fn: () => Promise<T>): Promise<T> {
  if (queuePending >= MAX_QUEUED_JOBS) {
    throw new Error("RUNNER_BUSY");
  }

  queuePending++;
  const prev = queueTail;
  let release!: () => void;
  queueTail = new Promise<void>((resolve) => {
    release = resolve;
  });

  await prev;
  try {
    return await fn();
  } finally {
    queuePending--;
    release();
  }
}

function verifyRunnerSecret(provided: string | null, expected: string): boolean {
  if (!provided) return false;
  const a = createHash("sha256").update(provided).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

function jsonResponse(status: number, payload: unknown): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

async function readJsonBody(req: Request): Promise<unknown> {
  const contentLength = Number(req.headers.get("content-length") || "0");
  if (contentLength > MAX_BODY_BYTES) {
    throw new Error("BODY_TOO_LARGE");
  }

  const text = await req.text();
  if (Buffer.byteLength(text, "utf8") > MAX_BODY_BYTES) {
    throw new Error("BODY_TOO_LARGE");
  }

  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Error("INVALID_JSON");
  }
}

const server = Bun.serve({
  hostname: HOST,
  port: PORT,
  async fetch(req: Request) {
    const method = req.method.toUpperCase();
    const url = new URL(req.url);
    const pathname = url.pathname;

    // Lightweight health / warmup endpoint (zero DB, zero auth, <1ms response)
    if (
      (method === "GET" || method === "HEAD") &&
      (pathname === "/" ||
        pathname === "/health" ||
        pathname === "/api/system/status")
    ) {
      if (method === "HEAD") {
        return new Response(null, {
          status: 200,
          headers: { "Cache-Control": "no-store" },
        });
      }
      return jsonResponse(200, { ok: true, mode: "standalone-runner" });
    }

    // Protected server-to-server code execution endpoint
    if (method === "POST" && pathname === "/api/runner/execute") {
      const expectedSecret = process.env.REMOTE_RUNNER_SECRET?.trim();
      if (!expectedSecret) {
        return jsonResponse(503, {
          error: "Remote runner endpoint is not enabled.",
        });
      }

      const providedSecret = req.headers.get("x-runner-secret");
      if (!verifyRunnerSecret(providedSecret, expectedSecret)) {
        return jsonResponse(401, { error: "Unauthorized" });
      }

      try {
        const body = (await readJsonBody(req)) as {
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
          return jsonResponse(400, { error: "Invalid execution payload." });
        }

        if (code.length > 100_000 || testCases.length > 100) {
          return jsonResponse(413, {
            error: "Execution payload exceeds size limits.",
          });
        }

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

        return jsonResponse(200, result);
      } catch (err) {
        if (err instanceof Error && err.message === "BODY_TOO_LARGE") {
          return jsonResponse(413, {
            error: "Execution payload exceeds size limits.",
          });
        }
        if (err instanceof Error && err.message === "INVALID_JSON") {
          return jsonResponse(400, { error: "Invalid JSON payload." });
        }
        if (err instanceof Error && err.message === "RUNNER_BUSY") {
          return jsonResponse(429, {
            error: "Code runner is busy — please try again in a few seconds.",
          });
        }
        console.error("Standalone runner execution error:", err);
        return jsonResponse(500, { error: "Code execution failed." });
      }
    }

    return jsonResponse(404, { error: "Not found" });
  },
});

console.log(
  `Invaria standalone code runner listening on http://${server.hostname}:${server.port}`
);

const shutdown = () => {
  server.stop();
  process.exit(0);
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
