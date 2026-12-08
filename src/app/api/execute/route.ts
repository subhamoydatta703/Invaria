import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCodeRunner } from "@/lib/runner";
import type { DriverMeta, Language, SolveStatus, TestCase } from "@/types/dsa";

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

    if (!["java", "typescript", "python"].includes(language)) {
      return NextResponse.json(
        { error: "Unsupported language. Use java, typescript, or python." },
        { status: 400 }
      );
    }

    const problem = await prisma.problem.findUnique({
      where: { slug: problemSlug },
      include: { progress: true },
    });

    if (!problem) {
      return NextResponse.json({ error: "Problem not found." }, { status: 404 });
    }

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

    // Persist saved code + attempt + daily activity
    const existingSaved = problem.progress?.savedCodeJson
      ? (JSON.parse(problem.progress.savedCodeJson) as Partial<Record<Language, string>>)
      : {};
    existingSaved[language] = code;

    const aiMessagesCount = await prisma.aiMessage.count({
      where: { problemId: problem.id, role: "user" },
    });

    const hintsUsed = Math.max(
      body.hintsUsedCount ?? 0,
      problem.progress?.hintsUnlocked ?? 0
    );
    const struggleSeconds = Math.max(
      body.struggleSeconds ?? 0,
      problem.progress?.struggleSeconds ?? 0
    );

    const now = new Date();
    const today = getLocalDateKey(now);

    let recordedStatus: SolveStatus =
      (problem.progress?.status as SolveStatus | undefined) || "in_progress";
    let attemptStatus = "attempted";
    let needsTwinVerification = problem.progress?.needsTwinVerification ?? false;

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

      // Create Attempt record
      await prisma.attempt.create({
        data: {
          problemId: problem.id,
          language,
          code,
          status: attemptStatus,
          hintsUsedCount: hintsUsed,
          aiMessagesCount,
          struggleSeconds,
          passedTests: execution.passedCount,
          totalTests: execution.totalCount,
          runtimeMs: execution.totalRuntimeMs,
          errorSummary:
            execution.compileError ||
            execution.runtimeError ||
            execution.results.find((r) => r.error)?.error ||
            null,
        },
      });

      // Compute spaced repetition next review if assisted
      const nextReviewAt =
        execution.allPassed && attemptStatus !== "solved_solo"
          ? new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)
          : problem.progress?.nextReviewAt ?? null;

      await prisma.problemProgress.upsert({
        where: { problemId: problem.id },
        update: {
          status: recordedStatus,
          bestLanguage: execution.allPassed
            ? language
            : problem.progress?.bestLanguage ?? language,
          savedCodeJson: JSON.stringify(existingSaved),
          struggleSeconds,
          hintsUnlocked: hintsUsed,
          aiMessagesCount,
          needsTwinVerification,
          lastAttemptedAt: now,
          solvedAt: execution.allPassed
            ? problem.progress?.solvedAt ?? now
            : problem.progress?.solvedAt ?? null,
          nextReviewAt,
        },
        create: {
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

      // If this problem was the verification twin for another problem in the same pattern,
      // and the user just solved it SOLO, clear the verification badge on that pattern's twin!
      if (execution.allPassed && attemptStatus === "solved_solo") {
        const linkedProblems = await prisma.problem.findMany({
          where: { twinProblemSlug: problem.slug },
          select: { id: true },
        });
        if (linkedProblems.length > 0) {
          await prisma.problemProgress.updateMany({
            where: {
              problemId: { in: linkedProblems.map((p) => p.id) },
              needsTwinVerification: true,
            },
            data: { needsTwinVerification: false },
          });
        }
      }

      // Update DailyActivity for heatmap
      await prisma.dailyActivity.upsert({
        where: { date: today },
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
      // Save code draft on "run"
      await prisma.problemProgress.upsert({
        where: { problemId: problem.id },
        update: {
          savedCodeJson: JSON.stringify(existingSaved),
          struggleSeconds,
          lastAttemptedAt: now,
          status:
            recordedStatus === "not_started" ? "in_progress" : recordedStatus,
        },
        create: {
          problemId: problem.id,
          status: "in_progress",
          bestLanguage: language,
          savedCodeJson: JSON.stringify(existingSaved),
          struggleSeconds,
          lastAttemptedAt: now,
        },
      });
    }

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
