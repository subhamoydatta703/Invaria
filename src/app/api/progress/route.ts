import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Language } from "@/types/dsa";

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      problemSlug?: string;
      scratchpadNotes?: string;
      hintsUnlocked?: number;
      struggleSeconds?: number;
      studySecondsDelta?: number;
      language?: Language;
      code?: string;
    };

    if (!body.problemSlug) {
      return NextResponse.json(
        { error: "problemSlug is required." },
        { status: 400 }
      );
    }

    const problem = await prisma.problem.findUnique({
      where: { slug: body.problemSlug },
      include: { progress: true },
    });

    if (!problem) {
      return NextResponse.json({ error: "Problem not found." }, { status: 404 });
    }

    const savedCode = problem.progress?.savedCodeJson
      ? (JSON.parse(problem.progress.savedCodeJson) as Partial<
          Record<Language, string>
        >)
      : {};

    if (body.language && typeof body.code === "string") {
      savedCode[body.language] = body.code;
    }

    const nextHints =
      typeof body.hintsUnlocked === "number"
        ? Math.max(body.hintsUnlocked, problem.progress?.hintsUnlocked ?? 0)
        : problem.progress?.hintsUnlocked ?? 0;

    const nextStruggle =
      typeof body.struggleSeconds === "number"
        ? Math.max(body.struggleSeconds, problem.progress?.struggleSeconds ?? 0)
        : problem.progress?.struggleSeconds ?? 0;

    const progress = await prisma.problemProgress.upsert({
      where: { problemId: problem.id },
      update: {
        scratchpadNotes:
          typeof body.scratchpadNotes === "string"
            ? body.scratchpadNotes
            : problem.progress?.scratchpadNotes ?? "",
        hintsUnlocked: nextHints,
        struggleSeconds: nextStruggle,
        savedCodeJson: JSON.stringify(savedCode),
        lastAttemptedAt: new Date(),
        status:
          !problem.progress || problem.progress.status === "not_started"
            ? "in_progress"
            : problem.progress.status,
      },
      create: {
        problemId: problem.id,
        status: "in_progress",
        scratchpadNotes: body.scratchpadNotes ?? "",
        hintsUnlocked: nextHints,
        struggleSeconds: nextStruggle,
        savedCodeJson: JSON.stringify(savedCode),
        lastAttemptedAt: new Date(),
      },
    });

    if (typeof body.studySecondsDelta === "number" && body.studySecondsDelta > 0) {
      const today = getLocalDateKey();
      const clampedDelta = Math.min(Math.round(body.studySecondsDelta), 3600);
      await prisma.dailyActivity.upsert({
        where: { date: today },
        update: {
          studySeconds: { increment: clampedDelta },
        },
        create: {
          date: today,
          studySeconds: clampedDelta,
        },
      });
    }

    return NextResponse.json({ progress });
  } catch (err) {
    console.error("Progress API error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save progress." },
      { status: 500 }
    );
  }
}
