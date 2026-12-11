import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import { buildYouTubeWatchUrl, extractYouTubeVideoId } from "@/lib/youtube";
import type { Language } from "@/types/dsa";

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

    const body = (await req.json()) as {
      problemSlug?: string;
      scratchpadNotes?: string;
      customVideoUrl?: string | null;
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
      include: {
        progress: { where: { userId }, take: 1 },
      },
    });

    if (!problem) {
      return NextResponse.json({ error: "Problem not found." }, { status: 404 });
    }

    const prog = problem.progress[0];

    const savedCode = prog?.savedCodeJson
      ? (JSON.parse(prog.savedCodeJson) as Partial<Record<Language, string>>)
      : {};

    if (body.language && typeof body.code === "string") {
      savedCode[body.language] = body.code;
    }

    const nextHints =
      typeof body.hintsUnlocked === "number"
        ? Math.max(body.hintsUnlocked, prog?.hintsUnlocked ?? 0)
        : prog?.hintsUnlocked ?? 0;

    const nextStruggle =
      typeof body.struggleSeconds === "number"
        ? Math.max(body.struggleSeconds, prog?.struggleSeconds ?? 0)
        : prog?.struggleSeconds ?? 0;

    let nextCustomVideoUrl: string | null | undefined = prog?.customVideoUrl ?? null;
    if (body.customVideoUrl !== undefined) {
      if (body.customVideoUrl === null || body.customVideoUrl.trim() === "") {
        nextCustomVideoUrl = null;
      } else {
        const videoId = extractYouTubeVideoId(body.customVideoUrl);
        if (!videoId) {
          return NextResponse.json(
            { error: "Please enter a valid YouTube video URL." },
            { status: 400 }
          );
        }
        nextCustomVideoUrl = buildYouTubeWatchUrl(videoId);
      }
    }

    const progress = await prisma.problemProgress.upsert({
      where: { userId_problemId: { userId, problemId: problem.id } },
      update: {
        scratchpadNotes:
          typeof body.scratchpadNotes === "string"
            ? body.scratchpadNotes
            : prog?.scratchpadNotes ?? "",
        customVideoUrl: nextCustomVideoUrl,
        hintsUnlocked: nextHints,
        struggleSeconds: nextStruggle,
        savedCodeJson: JSON.stringify(savedCode),
        lastAttemptedAt: new Date(),
        status:
          !prog || prog.status === "not_started" ? "in_progress" : prog.status,
      },
      create: {
        userId,
        problemId: problem.id,
        status: "in_progress",
        scratchpadNotes: body.scratchpadNotes ?? "",
        customVideoUrl: nextCustomVideoUrl,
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
        where: { userId_date: { userId, date: today } },
        update: {
          studySeconds: { increment: clampedDelta },
        },
        create: {
          userId,
          date: today,
          studySeconds: clampedDelta,
        },
      });
    }

    return NextResponse.json({ progress });
  } catch (err) {
    console.error("Progress API error:", err);
    return NextResponse.json(
      { error: "Failed to save progress." },
      { status: 500 }
    );
  }
}
