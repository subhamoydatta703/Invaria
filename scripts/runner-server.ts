import { createHash, timingSafeEqual } from "node:crypto";
import http from "node:http";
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

function sendJson(
  res: http.ServerResponse,
  status: number,
  payload: unknown
): void {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function readJsonBody(req: http.IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    let settled = false;

    req.on("data", (chunk: Buffer) => {
      if (settled) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        settled = true;
        reject(new Error("BODY_TOO_LARGE"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (settled) return;
      settled = true;
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error("INVALID_JSON"));
      }
    });

    req.on("error", (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

const server = http.createServer(async (req, res) => {
  const method = (req.method || "GET").toUpperCase();
  const url = new URL(req.url || "/", `http://localhost:${PORT}`);
  const pathname = url.pathname;

  // Lightweight health / warmup endpoint (zero DB, zero auth, <1ms response)
  if (
    method === "GET" &&
    (pathname === "/" ||
      pathname === "/health" ||
      pathname === "/api/system/status")
  ) {
    sendJson(res, 200, { ok: true, mode: "standalone-runner" });
    return;
  }

  // Protected server-to-server code execution endpoint
  if (method === "POST" && pathname === "/api/runner/execute") {
    const expectedSecret = process.env.REMOTE_RUNNER_SECRET?.trim();
    if (!expectedSecret) {
      sendJson(res, 503, { error: "Remote runner endpoint is not enabled." });
      return;
    }

    const rawHeader = req.headers["x-runner-secret"];
    const providedSecret = Array.isArray(rawHeader)
      ? rawHeader[0] ?? null
      : rawHeader ?? null;

    if (!verifyRunnerSecret(providedSecret, expectedSecret)) {
      sendJson(res, 401, { error: "Unauthorized" });
      return;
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
        !["java", "typescript", "python"].includes(language) ||
        typeof code !== "string" ||
        !Array.isArray(testCases) ||
        !driverMeta
      ) {
        sendJson(res, 400, { error: "Invalid execution payload." });
        return;
      }

      if (code.length > 100_000 || testCases.length > 100) {
        sendJson(res, 413, { error: "Execution payload exceeds size limits." });
        return;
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

      sendJson(res, 200, result);
    } catch (err) {
      if (err instanceof Error && err.message === "BODY_TOO_LARGE") {
        sendJson(res, 413, { error: "Execution payload exceeds size limits." });
        return;
      }
      if (err instanceof Error && err.message === "INVALID_JSON") {
        sendJson(res, 400, { error: "Invalid JSON payload." });
        return;
      }
      if (err instanceof Error && err.message === "RUNNER_BUSY") {
        sendJson(res, 429, {
          error: "Code runner is busy — please try again in a few seconds.",
        });
        return;
      }
      console.error("Standalone runner execution error:", err);
      sendJson(res, 500, { error: "Code execution failed." });
    }
    return;
  }

  sendJson(res, 404, { error: "Not found" });
});

server.listen(PORT, HOST, () => {
  console.log(`Invaria standalone code runner listening on ${HOST}:${PORT}`);
});

const shutdown = () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 5_000).unref();
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
