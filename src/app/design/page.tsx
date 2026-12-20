import Link from "next/link";
import { ArrowRight, Blocks } from "lucide-react";
import { DesignCatalogClient } from "@/components/design/DesignCatalogClient";
import { getAuthContext } from "@/lib/auth";
import {
  getCachedDesignModules,
  getCachedLldCurriculumSummary,
  getCachedProjects,
} from "@/lib/curriculum-cache";
import { isSystemDesignEnabled } from "@/lib/feature-flags";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const MODULE_SYMPTOMS: Record<string, string[]> = {
  "a1-how-the-web-works": ["high latency", "polling overload", "slow API"],
  "a2-back-of-envelope-estimation": ["capacity sizing", "OOM crashes", "storage cost"],
  "a3-scaling-and-load-balancing": ["load balancing", "high latency", "server overload"],
  "a4-caching-and-cdns": ["high latency", "caching", "DB CPU 100%"],
  "a5-databases-and-indexing": ["slow query", "full table scan", "high latency"],
  "a6-replication-and-partitioning": ["sharding", "hot key", "replication lag"],
  "a7-consistency-and-cap": ["stale reads", "network partition", "quorum"],
  "a8-async-processing-and-queues": ["request timeouts", "traffic spikes", "duplicate jobs"],
  "a9-reliability-and-rate-limiting": ["502 errors", "retry storm", "rate limiting"],
  "a10-observability-and-security": ["p99 latency", "debugging prod", "API security"],
  "a11-storage-and-search-internals": ["write bottleneck", "slow search", "disk I/O"],
  "a12-locking-idempotency-transactions": ["race condition", "double booking", "duplicate payment"],
  "a13-microservices-api-gateway-storage": ["microservices", "API gateway", "S3 object storage"],
};

export default async function SystemDesignHubPage() {
  if (!isSystemDesignEnabled()) {
    return (
      <main className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2C2D3A] bg-[#21222D]">
          <Blocks className="h-5 w-5 text-[#A9DFD8]" />
        </div>

        <p className="mt-5 font-mono text-[11px] font-medium tracking-wider text-[#A9DFD8] uppercase">
          Coming Soon
        </p>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
          System Design Track
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[#87888C]">
          Fundamentals, runnable Low-Level Design, Pattern Mini-Builds, and
          High-Level Design case studies are in progress and will open here once
          the full track is ready.
        </p>

        <div className="mt-7 flex items-center gap-3">
          <Link
            href="/patterns"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#A9DFD8] px-4 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90"
          >
            Continue DSA Patterns
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-[#2C2D3A] px-4 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white"
          >
            Dashboard
          </Link>
        </div>
      </main>
    );
  }

  const [
    { userId },
    fundamentalsRaw,
    lldFoundationsRaw,
    hldRaw,
    lldRaw,
    projectsRaw,
  ] = await Promise.all([
    getAuthContext(),
    getCachedDesignModules("fundamentals"),
    getCachedDesignModules("lld_foundations"),
    getCachedDesignModules("hld"),
    getCachedLldCurriculumSummary(),
    getCachedProjects(),
  ]);
  const activeUserId = userId ?? "local-dev-user";

  const lldProblemIds = lldRaw.flatMap((m) => m.problems.map((p) => p.id));
  const lessonIds = [
    ...fundamentalsRaw.flatMap((m) => m.lessons.map((l) => l.id)),
    ...lldFoundationsRaw.flatMap((m) => m.lessons.map((l) => l.id)),
  ];
  const exerciseIds = [
    ...fundamentalsRaw.flatMap((m) => m.exercises.map((e) => e.id)),
    ...lldFoundationsRaw.flatMap((m) => m.exercises.map((e) => e.id)),
    ...hldRaw.flatMap((m) => m.exercises.map((e) => e.id)),
  ];
  const projectSlugs = projectsRaw
    .map((p) => p.problemSlug)
    .filter((s): s is string => Boolean(s));

  const [progressRows, lessonProgressRows, designSubs, projProblems] =
    await Promise.all([
      lldProblemIds.length > 0
        ? prisma.problemProgress.findMany({
            where: { userId: activeUserId, problemId: { in: lldProblemIds } },
            select: { problemId: true, status: true },
          })
        : [],
      lessonIds.length > 0
        ? prisma.designLessonProgress.findMany({
            where: { userId: activeUserId, lessonId: { in: lessonIds } },
            select: { lessonId: true, completed: true },
          })
        : [],
      exerciseIds.length > 0
        ? prisma.designSubmission.findMany({
            where: { userId: activeUserId, exerciseId: { in: exerciseIds } },
            orderBy: { createdAt: "desc" },
            select: { exerciseId: true, status: true, score: true },
          })
        : [],
      projectSlugs.length > 0
        ? prisma.problem.findMany({
            where: { slug: { in: projectSlugs } },
            select: {
              slug: true,
              progress: {
                where: { userId: activeUserId },
                take: 1,
                select: { status: true },
              },
            },
          })
        : [],
    ]);

  const statusByProblemId = new Map(
    progressRows.map((r) => [r.problemId, r.status])
  );
  const completedLessons = new Set(
    lessonProgressRows.filter((r) => r.completed).map((r) => r.lessonId)
  );
  const passedExercises = new Set(
    designSubs
      .filter((s) => s.status === "reviewed_solo" || (s.score ?? 0) >= 100)
      .map((s) => s.exerciseId)
  );
  const projStatusBySlug = new Map(
    projProblems.map((p) => [p.slug, p.progress[0]?.status ?? "not_started"])
  );

  const fundamentals = fundamentalsRaw.map((m) => {
    const lessonDone =
      m.lessons.length > 0 &&
      m.lessons.every((l) => completedLessons.has(l.id));
    const exDone =
      m.exercises.length > 0 &&
      m.exercises.every((e) => passedExercises.has(e.id));
    return {
      id: m.id,
      slug: m.slug,
      code: m.code,
      name: m.name,
      description: m.description,
      coreTradeoff: m.coreTradeoff,
      symptoms: MODULE_SYMPTOMS[m.slug] ?? [],
      completed: lessonDone && exDone,
      started: lessonDone || exDone,
    };
  });

  const lldFoundations = lldFoundationsRaw.map((m) => {
    const lessonDone =
      m.lessons.length > 0 &&
      m.lessons.every((l) => completedLessons.has(l.id));
    const exDone =
      m.exercises.length > 0 &&
      m.exercises.every((e) => passedExercises.has(e.id));
    return {
      id: m.id,
      slug: m.slug,
      code: m.code,
      name: m.name,
      description: m.description,
      coreTradeoff: m.coreTradeoff,
      symptoms: [],
      completed: lessonDone && exDone,
      started: lessonDone || exDone,
    };
  });

  const lldModules = lldRaw.map((m) => ({
    id: m.id,
    slug: m.slug,
    name: m.name,
    category: m.category,
    description: m.description,
    problems: m.problems.map((p) => ({
      ...p,
      status: statusByProblemId.get(p.id) ?? "not_started",
    })),
  }));

  const latestSubByExerciseId = new Map<
    string,
    { status: string; score: number | null }
  >();
  for (const s of designSubs) {
    if (!latestSubByExerciseId.has(s.exerciseId)) {
      latestSubByExerciseId.set(s.exerciseId, {
        status: s.status,
        score: s.score,
      });
    }
  }

  const hldCaseStudies = hldRaw
    .filter((m) => m.exercises.length > 0)
    .map((m) => {
      const ex = m.exercises[0];
      const sub = latestSubByExerciseId.get(ex.id);
      return {
        id: m.id,
        code: m.code,
        name: m.name,
        description: m.description,
        exerciseSlug: ex.slug,
        status: sub?.status ?? "not_started",
        score: sub?.score ?? null,
      };
    });

  const projects = projectsRaw.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    description: p.description,
    linkedPatternSlug: p.linkedPatternSlug,
    status: p.problemSlug
      ? projStatusBySlug.get(p.problemSlug) ?? "not_started"
      : "not_started",
  }));

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          System Design Curriculum
        </h1>
        <p className="mt-1 text-sm text-[#87888C]">
          13 Fundamentals playbooks · 6 Java OOP/SOLID/Patterns/Concurrency
          playbooks + 8 runnable LLD problems · 12 HLD case studies with AI
          Interviewer · 7 Mini-Builds &amp; Capstones.
        </p>
      </div>

      <DesignCatalogClient
        fundamentals={fundamentals}
        lldFoundations={lldFoundations}
        lldModules={lldModules}
        hldCaseStudies={hldCaseStudies}
        projects={projects}
      />
    </main>
  );
}
