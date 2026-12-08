import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { studySecondsDelta?: number };
    const delta = Math.min(Math.max(Math.round(body.studySecondsDelta ?? 0), 0), 3600);
    if (delta <= 0) {
      return NextResponse.json({ ok: true });
    }

    const today = getLocalDateKey();
    await prisma.dailyActivity.upsert({
      where: { date: today },
      update: { studySeconds: { increment: delta } },
      create: { date: today, studySeconds: delta },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to record study time." }, { status: 500 });
  }
}
