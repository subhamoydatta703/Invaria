import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";
import { probeRemoteRunner } from "@/lib/runner/warmup-worker";

export const maxDuration = 60;

/**
 * Lightweight background ping to wake up a sleeping Render / HF Docker code runner
 * as soon as a user opens Invaria (including /sign-in), signs in, or returns
 * to the tab — bounded to 18s per probe so Vercel never returns a 504 timeout.
 *
 * Public-safe: rate-limited by IP, deduplicated in-flight, and returns only `{ warmed }`.
 */
export async function POST(req: Request) {
  const limited = enforceRateLimit(req, "web");
  if (limited) return limited;

  const result = await probeRemoteRunner(18_000);
  return NextResponse.json(result);
}
