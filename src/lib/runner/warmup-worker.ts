import { after } from "next/server";

// Render free tier sleeps after ~15m idle; cache confirmed warm state for 4m
// so frequent page loads don't spam the runner while keeping it continuously awake.
const WARMUP_COOLDOWN_MS = 4 * 60_000;
const RETRY_DELAYS_MS = [1500, 2500, 3500];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const globalWarmup = globalThis as unknown as {
  __invariaLastRunnerWarmup?: number;
  __invariaWarmupInFlight?: Promise<boolean>;
};

export interface WarmupProbeResult {
  warmed: boolean;
  cached?: boolean;
  provider?: string;
}

async function runWakeLoop(baseUrl: string, budgetMs: number): Promise<boolean> {
  const deadline = Date.now() + budgetMs;
  let attempt = 0;

  while (Date.now() < deadline) {
    const remaining = deadline - Date.now();
    if (remaining < 1_500) break;

    try {
      const res = await fetch(`${baseUrl}/api/system/status?ping=1`, {
        method: "GET",
        cache: "no-store",
        signal: AbortSignal.timeout(Math.min(remaining, 12_000)),
      });

      if (res.ok) {
        globalWarmup.__invariaLastRunnerWarmup = Date.now();
        return true;
      }

      // Retry transient proxy/boot statuses (Render returns 502/503/504 while booting)
      if (res.status !== 502 && res.status !== 503 && res.status !== 504) {
        return false;
      }
    } catch {
      // Connection refused / reset / timeout while container spins up -> retry
    }

    const delay =
      RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)];
    attempt++;
    if (deadline - Date.now() <= delay + 1_500) break;
    await sleep(delay);
  }

  return false;
}

/**
 * Deduplicated server-side warmup probe against the remote Docker runner.
 * Keeps individual calls bounded (default 18s) so Vercel never hits a 504 timeout.
 */
export async function probeRemoteRunner(
  budgetMs = 18_000
): Promise<WarmupProbeResult> {
  const provider = (process.env.CODE_RUNNER_PROVIDER || "local").toLowerCase();
  const baseUrl = process.env.REMOTE_RUNNER_URL?.trim().replace(/\/+$/, "");

  if (provider !== "remote" || !baseUrl) {
    return { warmed: true, provider };
  }

  const now = Date.now();
  const last = globalWarmup.__invariaLastRunnerWarmup ?? 0;
  if (now - last < WARMUP_COOLDOWN_MS) {
    return { warmed: true, cached: true };
  }

  if (!globalWarmup.__invariaWarmupInFlight) {
    globalWarmup.__invariaWarmupInFlight = runWakeLoop(
      baseUrl,
      budgetMs
    ).finally(() => {
      globalWarmup.__invariaWarmupInFlight = undefined;
    });
  }

  const warmed = await globalWarmup.__invariaWarmupInFlight;
  return { warmed };
}

/**
 * Server-side entry-point worker: fires a non-blocking wakeup ping to the
 * remote Docker runner via Next.js `after()` the moment any user hits a page,
 * before the browser even downloads JS or mounts React — with zero SSR latency.
 */
export function scheduleServerRunnerWarmup(): void {
  const provider = (process.env.CODE_RUNNER_PROVIDER || "local").toLowerCase();
  const baseUrl = process.env.REMOTE_RUNNER_URL?.trim();
  if (provider !== "remote" || !baseUrl) return;

  const last = globalWarmup.__invariaLastRunnerWarmup ?? 0;
  if (Date.now() - last < WARMUP_COOLDOWN_MS) return;

  try {
    after(async () => {
      await probeRemoteRunner(25_000).catch(() => {});
    });
  } catch {
    // Ignore outside dynamic request scopes (e.g., static prerendering)
  }
}
