import { notFound, redirect } from "next/navigation";
import { ProblemWorkspace } from "@/components/workspace/ProblemWorkspace";
import { getAuthContext } from "@/lib/auth";
import { getCachedCurriculumSummary } from "@/lib/curriculum-cache";
import { isSystemDesignEnabled } from "@/lib/feature-flags";
import { prisma } from "@/lib/prisma";
import type {
  ExampleItem,
  HintItem,
  Language,
  SolveStatus,
  StarterCodeMap,
} from "@/types/dsa";

export const dynamic = "force-dynamic";

export default async function ProblemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, { userId }] = await Promise.all([params, getAuthContext()]);
  const activeUserId = userId ?? "local-dev-user";

  const [problem, curriculum] = await Promise.all([
    prisma.problem.findUnique({
      where: { slug },
      select: {
        slug: true,
        title: true,
        difficulty: true,
        subPattern: true,
        leetcodeNumber: true,
        leetcodeUrl: true,
        twinProblemSlug: true,
        statementMd: true,
        constraintsJson: true,
        examplesJson: true,
        hintsJson: true,
        starterCodeJson: true,
        timeComplexity: true,
        spaceComplexity: true,
        approachSummary: true,
        pattern: {
          select: {
            slug: true,
            track: true,
            name: true,
            mentalModel: true,
          },
        },
        progress: {
          where: { userId: activeUserId },
          take: 1,
          select: {
            status: true,
            savedCodeJson: true,
            scratchpadNotes: true,
            customVideoUrl: true,
            struggleSeconds: true,
            hintsUnlocked: true,
            aiMessagesCount: true,
          },
        },
        attempts: {
          where: { userId: activeUserId },
          orderBy: { createdAt: "desc" },
          take: 15,
          select: {
            id: true,
            language: true,
            code: true,
            status: true,
            passedTests: true,
            totalTests: true,
            runtimeMs: true,
            struggleSeconds: true,
            createdAt: true,
          },
        },
        aiMessages: {
          where: { userId: activeUserId },
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            role: true,
            content: true,
            provider: true,
            model: true,
            mode: true,
            createdAt: true,
          },
        },
      },
    }),
    getCachedCurriculumSummary(),
  ]);

  if (!problem) {
    notFound();
  }

  if (problem.pattern.track === "lld" && !isSystemDesignEnabled()) {
    redirect("/design");
  }

  const prog = problem.progress[0];

  let twin: { slug: string; title: string } | null = null;
  if (problem.twinProblemSlug) {
    for (const pat of curriculum) {
      const found = pat.problems.find(
        (p) => p.slug === problem.twinProblemSlug
      );
      if (found) {
        twin = { slug: found.slug, title: found.title };
        break;
      }
    }
    if (!twin) {
      twin = await prisma.problem.findUnique({
        where: { slug: problem.twinProblemSlug },
        select: { slug: true, title: true },
      });
    }
  }

  const savedCode = prog?.savedCodeJson
    ? (JSON.parse(prog.savedCodeJson) as Partial<Record<Language, string>>)
    : {};

  return (
    <ProblemWorkspace
      problem={{
        slug: problem.slug,
        title: problem.title,
        difficulty: problem.difficulty,
        subPattern: problem.subPattern,
        leetcodeNumber: problem.leetcodeNumber,
        leetcodeUrl: problem.leetcodeUrl,
        statementMd: problem.statementMd,
        constraints: JSON.parse(problem.constraintsJson) as string[],
        examples: JSON.parse(problem.examplesJson) as ExampleItem[],
        hints: JSON.parse(problem.hintsJson) as HintItem[],
        starterCode: JSON.parse(problem.starterCodeJson) as StarterCodeMap,
        timeComplexity: problem.timeComplexity,
        spaceComplexity: problem.spaceComplexity,
        approachSummary: problem.approachSummary,
        pattern: {
          slug: problem.pattern.slug,
          name: problem.pattern.name,
          mentalModel: problem.pattern.mentalModel,
        },
      }}
      twinProblem={twin}
      initialProgress={{
        status: (prog?.status as SolveStatus) ?? "not_started",
        savedCode,
        scratchpadNotes: prog?.scratchpadNotes ?? "",
        customVideoUrl: prog?.customVideoUrl ?? null,
        struggleSeconds: prog?.struggleSeconds ?? 0,
        hintsUnlocked: prog?.hintsUnlocked ?? 0,
        aiMessagesCount: prog?.aiMessagesCount ?? 0,
      }}
      initialMessages={problem.aiMessages.map((m) => ({
        id: m.id,
        role: m.role as "user" | "assistant",
        content: m.content,
        provider: m.provider,
        model: m.model,
        mode: m.mode,
        createdAt: m.createdAt.toISOString(),
      }))}
      initialAttempts={problem.attempts.map((a) => ({
        id: a.id,
        language: a.language,
        code: a.code,
        status: a.status,
        passedTests: a.passedTests,
        totalTests: a.totalTests,
        runtimeMs: a.runtimeMs,
        struggleSeconds: a.struggleSeconds,
        createdAt: a.createdAt.toISOString(),
      }))}
    />
  );
}
