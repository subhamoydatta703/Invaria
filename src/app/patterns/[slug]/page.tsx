import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Compass, Lightbulb } from "lucide-react";
import { PatternLadderClient } from "@/components/PatternLadderClient";
import { PatternTemplateTabs } from "@/components/PatternTemplateTabs";
import { getAuthContext } from "@/lib/auth";
import { getCachedPatternDetail } from "@/lib/curriculum-cache";
import { isSystemDesignEnabled } from "@/lib/feature-flags";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PatternDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, { userId }] = await Promise.all([params, getAuthContext()]);
  const activeUserId = userId ?? "local-dev-user";

  const [pattern, progressRows] = await Promise.all([
    getCachedPatternDetail(slug),
    prisma.problemProgress.findMany({
      where: { userId: activeUserId },
      select: { problemId: true, status: true },
    }),
  ]);

  if (!pattern) {
    notFound();
  }

  if (pattern.track !== "dsa" && !isSystemDesignEnabled()) {
    redirect("/design");
  }

  const statusByProblemId = new Map(
    progressRows.map((row) => [row.problemId, row.status])
  );

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <Link
          href={pattern.track === "lld" ? "/design" : "/patterns"}
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {pattern.track === "lld" ? "Back to System Design" : "Back to Patterns"}
        </Link>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-medium text-zinc-400 uppercase">
            {pattern.category}
          </span>
        </div>

        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
          {pattern.name}
        </h1>
        <p className="mt-1.5 text-sm text-zinc-400">{pattern.description}</p>
      </div>

      {/* Mental Model + When To Use */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
            <Lightbulb className="h-4 w-4" />
            Core Invariant & Mental Model
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">
            {pattern.mentalModel}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
            <Compass className="h-4 w-4 text-sky-400" />
            When to Recognize This Pattern
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-400">
            {pattern.whenToUse}
          </p>
        </div>
      </div>

      {/* Canonical Template */}
      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-zinc-200">
          Canonical Pattern Template
        </h2>
        <PatternTemplateTabs
          templateJava={pattern.templateJava}
          templateTs={pattern.templateTs}
          templatePython={pattern.templatePython}
        />
      </section>

      {/* Progressive Ladder with Search + Level Filter */}
      <PatternLadderClient
        problems={pattern.problems.map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          difficulty: p.difficulty,
          subPattern: p.subPattern,
          leetcodeNumber: p.leetcodeNumber,
          leetcodeUrl: p.leetcodeUrl,
          timeComplexity: p.timeComplexity,
          spaceComplexity: p.spaceComplexity,
          orderInPattern: p.orderInPattern,
          status: statusByProblemId.get(p.id) ?? "not_started",
        }))}
      />
    </main>
  );
}
