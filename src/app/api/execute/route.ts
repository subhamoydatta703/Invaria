import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getCodeRunner } from "@/lib/runner";
import type { DriverMeta, Language, SolveStatus, TestCase } from "@/types/dsa";

export const maxDuration = 60;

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

    const limited = enforceRateLimit(req, "execute", userId);
    if (limited) return limited;

    const body = (await req.json()) as {
      problemSlug?: string;
      language?: Language;
      code?: string;
      mode?: "run" | "submit";
      struggleSeconds?: number;
      hintsUsedCount?: number;
    };

    const { problemSlug, language, code, mode = "run" } = body;

    if (!problemSlug || !language || typeof code !== "string") {
      return NextResponse.json(
        { error: "Missing problemSlug, language, or code." },
        { status: 400 }
      );
    }

    if (!["java", "cpp", "typescript", "python"].includes(language)) {
      return NextResponse.json(
        { error: "Unsupported language. Use java, cpp, typescript, or python." },
        { status: 400 }
      );
    }

    const problem = await prisma.problem.findUnique({
      where: { slug: problemSlug },
      include: {
        pattern: { select: { slug: true } },
        progress: { where: { userId }, take: 1 },
      },
    });

    if (!problem) {
      return NextResponse.json({ error: "Problem not found." }, { status: 404 });
    }

    const prog = problem.progress[0];
    const allTestCases = JSON.parse(problem.testCasesJson) as TestCase[];
    const driverMeta = JSON.parse(problem.driverMetaJson) as DriverMeta;

    const selectedTests =
      mode === "submit"
        ? allTestCases
        : allTestCases.filter((tc) => !tc.isHidden);

    const runner = getCodeRunner();
    const execution = await runner.execute({
      language,
      code,
      testCases: selectedTests.length > 0 ? selectedTests : allTestCases,
      driverMeta,
    });

    // If the remote runner is still cold-starting, return without polluting
    // attempt history or daily submission stats so the client can seamlessly retry.
    if (execution.coldStartPending) {
      return NextResponse.json({
        execution,
        attemptStatus: null,
        recordedStatus:
          (prog?.status as SolveStatus | undefined) || "not_started",
        needsTwinVerification: prog?.needsTwinVerification ?? false,
        twinProblemSlug: problem.twinProblemSlug,
      });
    }

    const existingSaved = prog?.savedCodeJson
      ? (JSON.parse(prog.savedCodeJson) as Partial<Record<Language, string>>)
      : {};
    existingSaved[language] = code;

    const aiMessagesCount = await prisma.aiMessage.count({
      where: { userId, problemId: problem.id, role: "user" },
    });

    const hintsUsed = Math.max(
      body.hintsUsedCount ?? 0,
      prog?.hintsUnlocked ?? 0
    );
    const struggleSeconds = Math.max(
      body.struggleSeconds ?? 0,
      prog?.struggleSeconds ?? 0
    );

    const now = new Date();
    const today = getLocalDateKey(now);

    let recordedStatus: SolveStatus =
      (prog?.status as SolveStatus | undefined) || "in_progress";
    let attemptStatus = "attempted";
    let needsTwinVerification = prog?.needsTwinVerification ?? false;

    if (mode === "submit") {
      if (execution.allPassed) {
        if (aiMessagesCount > 0) {
          attemptStatus = "solved_with_ai";
          needsTwinVerification = true;
          if (recordedStatus !== "solved_solo") {
            recordedStatus = "solved_with_ai";
          }
        } else if (hintsUsed > 0) {
          attemptStatus = "solved_with_hints";
          needsTwinVerification = true;
          if (recordedStatus !== "solved_solo") {
            recordedStatus = "solved_with_hints";
          }
        } else {
          attemptStatus = "solved_solo";
          recordedStatus = "solved_solo";
          needsTwinVerification = false;
        }
      } else if (recordedStatus === "not_started") {
        recordedStatus = "in_progress";
      }

      const persistedRuntimeMs =
        execution.totalRuntimeMs > 0
          ? Math.max(1, Math.round(execution.totalRuntimeMs))
          : 0;

      await prisma.attempt.create({
        data: {
          userId,
          problemId: problem.id,
          language,
          code,
          status: attemptStatus,
          hintsUsedCount: hintsUsed,
          aiMessagesCount,
          struggleSeconds,
          passedTests: execution.passedCount,
          totalTests: execution.totalCount,
          runtimeMs: persistedRuntimeMs,
          errorSummary:
            execution.compileError ||
            execution.runtimeError ||
            execution.results.find((r) => r.error)?.error ||
            null,
        },
      });

      const nextReviewAt =
        execution.allPassed && attemptStatus !== "solved_solo"
          ? new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)
          : prog?.nextReviewAt ?? null;

      await prisma.problemProgress.upsert({
        where: { userId_problemId: { userId, problemId: problem.id } },
        update: {
          status: recordedStatus,
          bestLanguage: execution.allPassed
            ? language
            : prog?.bestLanguage ?? language,
          savedCodeJson: JSON.stringify(existingSaved),
          struggleSeconds,
          hintsUnlocked: hintsUsed,
          aiMessagesCount,
          needsTwinVerification,
          lastAttemptedAt: now,
          solvedAt: execution.allPassed
            ? prog?.solvedAt ?? now
            : prog?.solvedAt ?? null,
          nextReviewAt,
        },
        create: {
          userId,
          problemId: problem.id,
          status: recordedStatus,
          bestLanguage: language,
          savedCodeJson: JSON.stringify(existingSaved),
          struggleSeconds,
          hintsUnlocked: hintsUsed,
          aiMessagesCount,
          needsTwinVerification,
          lastAttemptedAt: now,
          solvedAt: execution.allPassed ? now : null,
          nextReviewAt,
        },
      });

      if (execution.allPassed && attemptStatus === "solved_solo") {
        const linkedProblems = await prisma.problem.findMany({
          where: { twinProblemSlug: problem.slug },
          select: { id: true },
        });
        if (linkedProblems.length > 0) {
          await prisma.problemProgress.updateMany({
            where: {
              userId,
              problemId: { in: linkedProblems.map((p) => p.id) },
              needsTwinVerification: true,
            },
            data: { needsTwinVerification: false },
          });
        }
      }

      await prisma.dailyActivity.upsert({
        where: { userId_date: { userId, date: today } },
        update: {
          submissionsCount: { increment: 1 },
          problemsAttempted: { increment: 1 },
          problemsSolvedSolo:
            attemptStatus === "solved_solo" ? { increment: 1 } : undefined,
          problemsSolvedAssisted:
            attemptStatus === "solved_with_hints" ||
            attemptStatus === "solved_with_ai"
              ? { increment: 1 }
              : undefined,
        },
        create: {
          userId,
          date: today,
          submissionsCount: 1,
          problemsAttempted: 1,
          problemsSolvedSolo: attemptStatus === "solved_solo" ? 1 : 0,
          problemsSolvedAssisted:
            attemptStatus === "solved_with_hints" ||
            attemptStatus === "solved_with_ai"
              ? 1
              : 0,
          studySeconds: 0,
        },
      });
    } else {
      await prisma.problemProgress.upsert({
        where: { userId_problemId: { userId, problemId: problem.id } },
        update: {
          savedCodeJson: JSON.stringify(existingSaved),
          struggleSeconds,
          lastAttemptedAt: now,
          status:
            recordedStatus === "not_started" ? "in_progress" : recordedStatus,
        },
        create: {
          userId,
          problemId: problem.id,
          status: "in_progress",
          bestLanguage: language,
          savedCodeJson: JSON.stringify(existingSaved),
          struggleSeconds,
          lastAttemptedAt: now,
        },
      });
    }

    revalidatePath("/");
    revalidatePath("/patterns");
    revalidatePath("/design");
    revalidatePath(`/patterns/${problem.pattern.slug}`);
    revalidatePath(`/problems/${problem.slug}`);

    return NextResponse.json({
      execution,
      attemptStatus,
      recordedStatus,
      needsTwinVerification,
      twinProblemSlug: problem.twinProblemSlug,
    });
  } catch (err) {
    console.error("Execute API error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Execution failed." },
      { status: 500 }
    );
  }
}
