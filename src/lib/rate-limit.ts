import { NextResponse } from "next/server";

export type RateLimitTier = "web" | "execute" | "ai_chat" | "ai_import";

interface WindowRule {
  max: number;
  windowMs: number;
  label: string;
}

const TIER_RULES: Record<RateLimitTier, WindowRule[]> = {
  web: [{ max: 120, windowMs: 60_000, label: "120 requests per minute" }],
  execute: [{ max: 20, windowMs: 60_000, label: "20 code runs per minute" }],
  ai_chat: [
    { max: 5, windowMs: 10 * 60_000, label: "5 AI messages per 10 minutes" },
    { max: 20, windowMs: 24 * 60 * 60_000, label: "20 AI messages per day" },
  ],
  ai_import: [
    { max: 3, windowMs: 60 * 60_000, label: "3 URL imports per hour" },
  ],
};

// Sliding-window timestamp store (in-memory; swap to Upstash Redis for multi-region serverless)
const globalStore = globalThis as unknown as {
  __invariaRateLimits?: Map<string, number[]>;
};

const store =
  globalStore.__invariaRateLimits ??
  (globalStore.__invariaRateLimits = new Map<string, number[]>());

function getClientIdentifier(req: Request, userId?: string | null): string {
  if (userId) return `u:${userId}`;
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return `ip:${forwarded.split(",")[0].trim()}`;
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return `ip:${realIp.trim()}`;
  return "ip:local";
}

export interface RateLimitCheckResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
  violatedRule?: string;
}

export function checkRateLimit(
  identifier: string,
  tier: RateLimitTier
): RateLimitCheckResult {
  const now = Date.now();
  const rules = TIER_RULES[tier];

  let tightestLimit = rules[0].max;
  let tightestRemaining = rules[0].max;
  let tightestResetSec = Math.ceil(rules[0].windowMs / 1000);

  for (let i = 0; i < rules.length; i++) {
    const rule = rules[i];
    const key = `${tier}:${i}:${identifier}`;
    const timestamps = store.get(key) ?? [];
    const cutoff = now - rule.windowMs;
    const active = timestamps.filter((t) => t > cutoff);

    if (active.length >= rule.max) {
      const oldest = active[0] ?? now;
      const retryAfterSec = Math.max(
        1,
        Math.ceil((oldest + rule.windowMs - now) / 1000)
      );
      store.set(key, active);
      return {
        allowed: false,
        limit: rule.max,
        remaining: 0,
        resetSeconds: retryAfterSec,
        violatedRule: rule.label,
      };
    }

    const rem = rule.max - active.length - 1;
    if (rem < tightestRemaining) {
      tightestLimit = rule.max;
      tightestRemaining = rem;
      tightestResetSec = Math.ceil(rule.windowMs / 1000);
    }
  }

  // Record this request across all rules in the tier
  for (let i = 0; i < rules.length; i++) {
    const rule = rules[i];
    const key = `${tier}:${i}:${identifier}`;
    const cutoff = now - rule.windowMs;
    const active = (store.get(key) ?? []).filter((t) => t > cutoff);
    active.push(now);
    store.set(key, active);
  }

  // Opportunistic cleanup when store grows large
  if (store.size > 5000) {
    for (const [k, vals] of store.entries()) {
      if (vals.length === 0 || vals[vals.length - 1] < now - 24 * 60 * 60_000) {
        store.delete(k);
      }
    }
  }

  return {
    allowed: true,
    limit: tightestLimit,
    remaining: Math.max(0, tightestRemaining),
    resetSeconds: tightestResetSec,
  };
}

/**
 * Enforces tiered rate limiting on an API route.
 * Returns a 429 NextResponse if limit is exceeded, or `null` if allowed.
 */
export function enforceRateLimit(
  req: Request,
  tier: RateLimitTier,
  userId?: string | null
): NextResponse | null {
  // Global shared-key RPM guard for AI tiers (protects Groq/OpenRouter free RPM caps)
  if (tier === "ai_chat" || tier === "ai_import") {
    const globalRes = checkRateLimit("global:ai", "execute"); // max 20 AI calls/min globally
    if (!globalRes.allowed) {
      return NextResponse.json(
        {
          error: `AI service is busy right now. Please wait ${globalRes.resetSeconds}s and retry.`,
          retryAfterSeconds: globalRes.resetSeconds,
        },
        {
          status: 429,
          headers: { "Retry-After": String(globalRes.resetSeconds) },
        }
      );
    }
  }

  const id = getClientIdentifier(req, userId);
  const res = checkRateLimit(id, tier);
  if (!res.allowed) {
    return NextResponse.json(
      {
        error: `Rate limit exceeded (${res.violatedRule}). Please wait ${res.resetSeconds}s before trying again.`,
        retryAfterSeconds: res.resetSeconds,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(res.resetSeconds),
          "X-RateLimit-Limit": String(res.limit),
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String(res.resetSeconds),
        },
      }
    );
  }
  return null;
}
