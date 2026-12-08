import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export async function POST(req: Request) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const limited = enforceRateLimit(req, "web", userId);
    if (limited) return limited;

    const body = (await req.json()) as { studySecondsDelta?: number };
    const delta = Math.min(
      Math.max(Math.round(body.studySecondsDelta ?? 0), 0),
      3600
    );
    if (delta <= 0) {
      return NextResponse.json({ ok: true });
    }

    const today = getLocalDateKey();
    await prisma.dailyActivity.upsert({
      where: { userId_date: { userId, date: today } },
      update: { studySeconds: { increment: delta } },
      create: { userId, date: today, studySeconds: delta },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to record study time." },
      { status: 500 }
    );
  }
}
