import { notFound } from "next/navigation";
import { ProblemWorkspace } from "@/components/workspace/ProblemWorkspace";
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
  const { slug } = await params;

  const problem = await prisma.problem.findUnique({
    where: { slug },
    include: {
      pattern: true,
      progress: true,
      attempts: {
        orderBy: { createdAt: "desc" },
        take: 15,
      },
      aiMessages: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!problem) {
    notFound();
  }

  const twin = problem.twinProblemSlug
    ? await prisma.problem.findUnique({
        where: { slug: problem.twinProblemSlug },
        select: { slug: true, title: true },
      })
    : null;

  const savedCode = problem.progress?.savedCodeJson
    ? (JSON.parse(problem.progress.savedCodeJson) as Partial<
        Record<Language, string>
      >)
    : {};

  return (
    <ProblemWorkspace
      problem={{
        slug: problem.slug,
        title: problem.title,
        difficulty: problem.difficulty,
        leetcodeNumber: problem.leetcodeNumber,
        leetcodeUrl: problem.leetcodeUrl,
        statementMd: problem.statementMd,
        constraints: JSON.parse(problem.constraintsJson) as string[],
        examples: JSON.parse(problem.examplesJson) as ExampleItem[],
        hints: JSON.parse(problem.hintsJson) as HintItem[],
        starterCode: JSON.parse(problem.starterCodeJson) as StarterCodeMap,
        timeComplexity: problem.timeComplexity,
        spaceComplexity: problem.spaceComplexity,
        pattern: {
          slug: problem.pattern.slug,
          name: problem.pattern.name,
          mentalModel: problem.pattern.mentalModel,
        },
      }}
      twinProblem={twin}
      initialProgress={{
        status: (problem.progress?.status as SolveStatus) ?? "not_started",
        savedCode,
        scratchpadNotes: problem.progress?.scratchpadNotes ?? "",
        struggleSeconds: problem.progress?.struggleSeconds ?? 0,
        hintsUnlocked: problem.progress?.hintsUnlocked ?? 0,
        aiMessagesCount: problem.progress?.aiMessagesCount ?? 0,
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
