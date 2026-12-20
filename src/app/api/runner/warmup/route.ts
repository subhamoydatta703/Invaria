import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;

const WARMUP_COOLDOWN_MS = 5 * 60_000;

const globalWarmup = globalThis as unknown as {
  __invariaLastRunnerWarmup?: number;
};

/**
 * Lightweight background ping to wake up a sleeping Render Docker code runner
 * when a user opens a problem workspace, so their first Run/Submit doesn't wait
 * ~45s for a cold container boot.
 */
export async function POST(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = enforceRateLimit(req, "web", userId);
  if (limited) return limited;

  const provider = (process.env.CODE_RUNNER_PROVIDER || "local").toLowerCase();
  const baseUrl = process.env.REMOTE_RUNNER_URL?.trim().replace(/\/+$/, "");

  if (provider !== "remote" || !baseUrl) {
    return NextResponse.json({ warmed: false });
  }

  const now = Date.now();
  const last = globalWarmup.__invariaLastRunnerWarmup ?? 0;
  if (now - last < WARMUP_COOLDOWN_MS) {
    return NextResponse.json({ warmed: true, cached: true });
  }

  globalWarmup.__invariaLastRunnerWarmup = now;

  try {
    const res = await fetch(`${baseUrl}/api/system/status?ping=1`, {
      method: "GET",
      signal: AbortSignal.timeout(50_000),
    });
    if (!res.ok) {
      globalWarmup.__invariaLastRunnerWarmup = 0;
      return NextResponse.json({ warmed: false, status: res.status });
    }
    return NextResponse.json({ warmed: true });
  } catch {
    // Allow immediate retry next time if wakeup timed out
    globalWarmup.__invariaLastRunnerWarmup = 0;
    return NextResponse.json({ warmed: false });
  }
}
