import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;

// Render free tier sleeps after ~15m idle; cache confirmed warm state for 4m
// so frequent navigations/tabs don't spam the runner while still keeping it awake.
const WARMUP_COOLDOWN_MS = 4 * 60_000;
const WARMUP_BUDGET_MS = 48_000;
const WARMUP_RETRY_DELAYS_MS = [2000, 3000, 4000, 5000];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const globalWarmup = globalThis as unknown as {
  __invariaLastRunnerWarmup?: number;
  __invariaWarmupInFlight?: Promise<boolean>;
};

async function wakeRemoteRunner(baseUrl: string): Promise<boolean> {
  const deadline = Date.now() + WARMUP_BUDGET_MS;
  let attempt = 0;

  while (Date.now() < deadline) {
    const remaining = deadline - Date.now();
    if (remaining < 1_500) break;

    try {
      const res = await fetch(`${baseUrl}/api/system/status?ping=1`, {
        method: "GET",
        cache: "no-store",
        signal: AbortSignal.timeout(Math.min(remaining, 20_000)),
      });

      if (res.ok) {
        globalWarmup.__invariaLastRunnerWarmup = Date.now();
        return true;
      }

      // Only retry transient proxy/boot statuses (Render returns 502/503/504 while waking)
      if (res.status !== 502 && res.status !== 503 && res.status !== 504) {
        return false;
      }
    } catch {
      // Connection refused / reset / timeout while container spins up -> retry
    }

    const delay =
      WARMUP_RETRY_DELAYS_MS[
        Math.min(attempt, WARMUP_RETRY_DELAYS_MS.length - 1)
      ];
    attempt++;
    if (deadline - Date.now() <= delay + 1_500) break;
    await sleep(delay);
  }

  return false;
}

/**
 * Lightweight background ping to wake up a sleeping Render Docker code runner
 * as soon as a user opens Invaria (including /sign-in), signs in, or returns
 * to the tab — so their first Run/Submit executes immediately without cold-start delay.
 *
 * Public-safe: rate-limited by IP, deduplicated in-flight, and returns only `{ warmed }`.
 */
export async function POST(req: Request) {
  const limited = enforceRateLimit(req, "web");
  if (limited) return limited;

  const provider = (process.env.CODE_RUNNER_PROVIDER || "local").toLowerCase();
  const baseUrl = process.env.REMOTE_RUNNER_URL?.trim().replace(/\/+$/, "");

  if (provider !== "remote" || !baseUrl) {
    return NextResponse.json({ warmed: true, provider });
  }

  const now = Date.now();
  const last = globalWarmup.__invariaLastRunnerWarmup ?? 0;
  if (now - last < WARMUP_COOLDOWN_MS) {
    return NextResponse.json({ warmed: true, cached: true });
  }

  // Deduplicate concurrent wakeups across tabs/users so only one wake loop hits Render
  if (!globalWarmup.__invariaWarmupInFlight) {
    globalWarmup.__invariaWarmupInFlight = wakeRemoteRunner(baseUrl).finally(
      () => {
        globalWarmup.__invariaWarmupInFlight = undefined;
      }
    );
  }

  const warmed = await globalWarmup.__invariaWarmupInFlight;
  return NextResponse.json({ warmed });
}
