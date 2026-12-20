import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";

function getLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export async function GET(req: Request) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const limited = enforceRateLimit(req, "web", userId);
    if (limited) return limited;

    const [patterns, activities, recentAttempts] = await Promise.all([
      prisma.pattern.findMany({
        where: { track: "dsa" },
        orderBy: { orderIndex: "asc" },
        include: {
          problems: {
            orderBy: { orderInPattern: "asc" },
            include: {
              progress: { where: { userId }, take: 1 },
            },
          },
        },
      }),
      prisma.dailyActivity.findMany({
        where: { userId },
        orderBy: { date: "asc" },
      }),
      prisma.attempt.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: {
          problem: {
            select: { slug: true, title: true, difficulty: true },
          },
        },
      }),
    ]);

    let totalProblems = 0;
    let solvedSolo = 0;
    let solvedAssisted = 0;
    let totalStudySeconds = 0;

    const allProblemsMap = new Map<
      string,
      {
        slug: string;
        title: string;
        difficulty: string;
        patternName: string;
        patternSlug: string;
        status: string;
      }
    >();

    for (const pat of patterns) {
      for (const prob of pat.problems) {
        totalProblems++;
        const st = prob.progress[0]?.status ?? "not_started";
        if (st === "solved_solo") solvedSolo++;
        else if (st === "solved_with_hints" || st === "solved_with_ai") {
          solvedAssisted++;
        }
        allProblemsMap.set(prob.slug, {
          slug: prob.slug,
          title: prob.title,
          difficulty: prob.difficulty,
          patternName: pat.name,
          patternSlug: pat.slug,
          status: st,
        });
      }
    }

    for (const act of activities) {
      totalStudySeconds += act.studySeconds;
    }

    const activeDates = new Set(
      activities
        .filter(
          (a) =>
            a.submissionsCount > 0 ||
            a.studySeconds >= 60 ||
            a.problemsAttempted > 0
        )
        .map((a) => a.date)
    );

    let currentStreak = 0;
    const cursor = new Date();
    if (!activeDates.has(getLocalDateKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (activeDates.has(getLocalDateKey(cursor))) {
      currentStreak++;
      cursor.setDate(cursor.getDate() - 1);
    }

    const verificationQueue: Array<{
      sourceSlug: string;
      sourceTitle: string;
      sourceStatus: string;
      patternName: string;
      patternSlug: string;
      twinSlug: string;
      twinTitle: string;
      twinDifficulty: string;
    }> = [];

    for (const pat of patterns) {
      for (const prob of pat.problems) {
        const prog = prob.progress[0];
        if (prog?.needsTwinVerification && prob.twinProblemSlug) {
          const twin = allProblemsMap.get(prob.twinProblemSlug);
          if (twin && twin.status !== "solved_solo") {
            verificationQueue.push({
              sourceSlug: prob.slug,
              sourceTitle: prob.title,
              sourceStatus: prog.status,
              patternName: pat.name,
              patternSlug: pat.slug,
              twinSlug: twin.slug,
              twinTitle: twin.title,
              twinDifficulty: twin.difficulty,
            });
          }
        }
      }
    }

    const patternSummaries = patterns.map((pat) => {
      const total = pat.problems.length;
      const solo = pat.problems.filter(
        (p) => p.progress[0]?.status === "solved_solo"
      ).length;
      const assisted = pat.problems.filter(
        (p) =>
          p.progress[0]?.status === "solved_with_hints" ||
          p.progress[0]?.status === "solved_with_ai"
      ).length;
      const nextProblem =
        pat.problems.find(
          (p) => !p.progress[0] || p.progress[0].status !== "solved_solo"
        ) ?? pat.problems[0];

      return {
        id: pat.id,
        slug: pat.slug,
        name: pat.name,
        category: pat.category,
        description: pat.description,
        mentalModel: pat.mentalModel,
        total,
        solo,
        assisted,
        nextProblemSlug: nextProblem?.slug ?? null,
        nextProblemTitle: nextProblem?.title ?? null,
      };
    });

    return NextResponse.json({
      stats: {
        totalProblems,
        solvedSolo,
        solvedAssisted,
        totalSolved: solvedSolo + solvedAssisted,
        currentStreak,
        totalStudyMinutes: Math.round(totalStudySeconds / 60),
      },
      activities,
      verificationQueue,
      patterns: patternSummaries,
      recentAttempts,
    });
  } catch (err) {
    console.error("Dashboard API error:", err);
    return NextResponse.json(
      { error: "Failed to load dashboard data." },
      { status: 500 }
    );
  }
}
