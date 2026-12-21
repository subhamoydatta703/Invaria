import Link from "next/link";
import { ArrowRight, GraduationCap } from "lucide-react";
import { PatternsCatalogClient } from "@/components/PatternsCatalogClient";
import { getAuthContext } from "@/lib/auth";
import { getCachedCurriculumSummary } from "@/lib/curriculum-cache";
import { DSA_FOUNDATION_MODULES } from "@/lib/dsa-foundations";
import { prisma } from "@/lib/prisma";
import { scheduleServerRunnerWarmup } from "@/lib/runner/warmup-worker";

export const dynamic = "force-dynamic";

export default async function PatternsIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  scheduleServerRunnerWarmup();
  const [{ userId }, sp] = await Promise.all([getAuthContext(), searchParams]);
  const activeUserId = userId ?? "local-dev-user";

  const [patterns, progressRows] = await Promise.all([
    getCachedCurriculumSummary(),
    prisma.problemProgress.findMany({
      where: { userId: activeUserId },
      select: { problemId: true, status: true },
    }),
  ]);

  const statusByProblemId = new Map(
    progressRows.map((row) => [row.problemId, row.status])
  );

  const serialized = patterns.map((pat) => ({
    id: pat.id,
    slug: pat.slug,
    name: pat.name,
    category: pat.category,
    description: pat.description,
    problems: pat.problems.map((prob) => ({
      id: prob.id,
      slug: prob.slug,
      title: prob.title,
      difficulty: prob.difficulty,
      subPattern: prob.subPattern,
      leetcodeNumber: prob.leetcodeNumber,
      timeComplexity: prob.timeComplexity,
      spaceComplexity: prob.spaceComplexity,
      orderInPattern: prob.orderInPattern,
      status: statusByProblemId.get(prob.id) ?? "not_started",
    })),
  }));

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          DSA Pattern Curriculum
        </h1>
        <p className="mt-1 text-sm text-[#87888C]">
          Start from zero with Step 0 Foundations, then master 16 patterns · 189
          progressive problems ordered Basic → Easy → Medium → Hard.
        </p>
      </div>

      {/* Step 0: Beginner DSA Foundations Banner */}
      <section className="rounded-2xl border border-[#A9DFD8]/25 bg-[#21222D] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#A9DFD8]/30 bg-[#A9DFD8]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#A9DFD8]">
              <GraduationCap className="h-3.5 w-3.5" />
              Step 0 · New to DSA? Start Here
            </div>
            <h2 className="mt-2 text-base font-bold text-white">
              DSA Foundations (F1–F6) — Learn Prerequisites in 20 Minutes
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#87888C]">
              Never solved a DSA problem before? Cover Big-O complexity,
              Java/TS/Python collections, arrays &amp; sorting, recursion &amp;
              call stack, linked lists &amp; trees, and graphs &amp; heaps
              before starting Pattern #1.
            </p>
          </div>

          <Link
            href="/patterns/foundations"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#A9DFD8] px-4 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90"
          >
            Open DSA Foundations
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {DSA_FOUNDATION_MODULES.map((mod) => (
            <Link
              key={mod.id}
              href={`/patterns/foundations?module=${mod.code}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2C2D3A] bg-[#171821] px-2.5 py-1.5 text-[11px] text-zinc-300 transition hover:border-[#A9DFD8]/45 hover:text-white"
            >
              <span className="font-mono font-semibold text-[#A9DFD8]">
                {mod.code}
              </span>
              <span>{mod.title}</span>
            </Link>
          ))}
        </div>
      </section>

      <PatternsCatalogClient
        patterns={serialized}
        initialQuery={sp.q ?? ""}
      />
    </main>
  );
}
