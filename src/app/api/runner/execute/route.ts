import { createHash, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { LocalCodeRunner } from "@/lib/runner/local";
import type { DriverMeta, Language, TestCase } from "@/types/dsa";

export const runtime = "nodejs";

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
      !["java", "typescript", "python"].includes(language) ||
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
    const result = await runner.execute({
      language,
      code,
      testCases,
      driverMeta,
      timeoutMs:
        typeof timeoutMs === "number"
          ? Math.min(Math.max(timeoutMs, 1000), 15_000)
          : undefined,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("Remote runner execution error:", err);
    return NextResponse.json(
      { error: "Code execution failed." },
      { status: 500 }
    );
  }
}
