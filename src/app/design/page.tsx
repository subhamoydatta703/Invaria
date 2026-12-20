import Link from "next/link";
import {
  ArrowRight,
  Blocks,
  CheckCircle2,
  Circle,
  Cpu,
  Network,
  Sparkles,
} from "lucide-react";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { getAuthContext } from "@/lib/auth";
import { getCachedLldCurriculumSummary } from "@/lib/curriculum-cache";
import { isSystemDesignEnabled } from "@/lib/feature-flags";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function SystemDesignHubPage() {
  if (!isSystemDesignEnabled()) {
    return (
      <main className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-3xl flex-col items-center justify-center px-4 py-12 text-center sm:px-6">
        <div className="w-full rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-8 sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#A9DFD8]/30 bg-[#171821]">
            <Blocks className="h-6 w-6 text-[#A9DFD8]" />
          </div>

          <span className="mt-4 inline-block rounded-full border border-[#A9DFD8]/30 bg-[#A9DFD8]/10 px-3 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-[#A9DFD8] uppercase">
            Coming Soon
          </span>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            System Design Track
          </h1>

          <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-[#87888C]">
            We&apos;re building a structured System Design track — Fundamentals,
            runnable Low-Level Design, High-Level Design case studies with a
            gated AI Interviewer, and real-world project builds.
          </p>

          <div className="mt-6 grid gap-3 text-left sm:grid-cols-3">
            <div className="rounded-xl border border-[#2C2D3A] bg-[#171821] p-3.5">
              <Cpu className="h-4 w-4 text-[#20AEF3]" />
              <p className="mt-2 text-xs font-semibold text-white">
                Fundamentals
              </p>
              <p className="mt-0.5 text-[11px] text-[#87888C]">
                Building blocks, estimations &amp; trade-offs
              </p>
            </div>

            <div className="rounded-xl border border-[#2C2D3A] bg-[#171821] p-3.5">
              <Blocks className="h-4 w-4 text-[#A9DFD8]" />
              <p className="mt-2 text-xs font-semibold text-white">
                Low-Level Design
              </p>
              <p className="mt-0.5 text-[11px] text-[#87888C]">
                Machine coding verified by hidden tests
              </p>
            </div>

            <div className="rounded-xl border border-[#2C2D3A] bg-[#171821] p-3.5">
              <Network className="h-4 w-4 text-[#F2C8ED]" />
              <p className="mt-2 text-xs font-semibold text-white">
                High-Level Design
              </p>
              <p className="mt-0.5 text-[11px] text-[#87888C]">
                Case studies, diagrams &amp; AI Interviewer
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/patterns"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#A9DFD8] px-4 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90"
            >
              Continue DSA Patterns
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center rounded-xl border border-[#2C2D3A] bg-[#171821] px-4 py-2 text-xs font-medium text-zinc-200 transition hover:border-[#A9DFD8]/40 hover:text-white"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const [{ userId }, lldModules] = await Promise.all([
    getAuthContext(),
    getCachedLldCurriculumSummary(),
  ]);
  const activeUserId = userId ?? "local-dev-user";

  const lldProblemIds = lldModules.flatMap((m) => m.problems.map((p) => p.id));
  const progressRows =
    lldProblemIds.length > 0
      ? await prisma.problemProgress.findMany({
          where: {
            userId: activeUserId,
            problemId: { in: lldProblemIds },
          },
          select: { problemId: true, status: true },
        })
      : [];

  const statusByProblemId = new Map(
    progressRows.map((row) => [row.problemId, row.status])
  );

  let totalProblems = 0;
  let solvedSolo = 0;
  let solvedAssisted = 0;

  for (const mod of lldModules) {
    for (const prob of mod.problems) {
      totalProblems++;
      const st = statusByProblemId.get(prob.id) ?? "not_started";
      if (st === "solved_solo") solvedSolo++;
      else if (st === "solved_with_hints" || st === "solved_with_ai") {
        solvedAssisted++;
      }
    }
  }

  const totalSolved = solvedSolo + solvedAssisted;

  return (
    <main className="mx-auto max-w-6xl space-y-8 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#A9DFD8]/30 bg-[#A9DFD8]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#A9DFD8] uppercase">
            Phase 1 · Low-Level Design Live
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            System Design Track
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#87888C]">
            Struggle first, design clean stateful invariants, and verify your
            code against hidden operation-sequence tests in Java, TypeScript, or
            Python.
          </p>
        </div>

        {/* Compact Progress Strip */}
        <div className="grid grid-cols-3 divide-x divide-[#2C2D3A] rounded-2xl border border-[#2C2D3A] bg-[#21222D]">
          <div className="px-4 py-2.5">
            <p className="text-[10px] font-medium text-[#87888C]">LLD Solved</p>
            <p className="mt-0.5 font-mono text-base font-bold text-white tabular-nums">
              {totalSolved}
              <span className="text-xs font-normal text-[#87888C]">
                /{totalProblems}
              </span>
            </p>
          </div>
          <div className="px-4 py-2.5">
            <p className="text-[10px] font-medium text-[#87888C]">Solo</p>
            <p className="mt-0.5 font-mono text-base font-bold text-[#A9DFD8] tabular-nums">
              {solvedSolo}
            </p>
          </div>
          <div className="px-4 py-2.5">
            <p className="text-[10px] font-medium text-[#87888C]">Modules</p>
            <p className="mt-0.5 font-mono text-base font-bold text-[#FEB95A] tabular-nums">
              {lldModules.length}
            </p>
          </div>
        </div>
      </div>

      {/* Live Track: Low-Level Design */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Blocks className="h-4 w-4 text-[#A9DFD8]" />
            <h2 className="text-sm font-semibold text-white">
              Low-Level Design (LLD) — Runnable Machine Coding
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[#87888C]">
            Java · TypeScript · Python
          </span>
        </div>

        {lldModules.length === 0 ? (
          <div className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-6 text-sm text-[#87888C]">
            No LLD modules seeded yet. Run{" "}
            <code className="rounded bg-[#171821] px-1.5 py-0.5 font-mono text-xs text-[#A9DFD8]">
              bun run db:seed
            </code>{" "}
            to populate the Phase 1 LLD curriculum.
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {lldModules.map((mod) => {
              const modSolved = mod.problems.filter((p) => {
                const st = statusByProblemId.get(p.id);
                return (
                  st === "solved_solo" ||
                  st === "solved_with_hints" ||
                  st === "solved_with_ai"
                );
              }).length;
              const pct =
                mod.problems.length > 0
                  ? Math.round((modSolved / mod.problems.length) * 100)
                  : 0;

              return (
                <div
                  key={mod.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="rounded-md border border-[#2C2D3A] bg-[#171821] px-2 py-0.5 font-mono text-[10px] font-medium text-[#A9DFD8] uppercase">
                          {mod.category}
                        </span>
                        <h3 className="mt-2 text-lg font-bold tracking-tight text-white">
                          {mod.name}
                        </h3>
                      </div>

                      <Link
                        href={`/patterns/${mod.slug}`}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#2C2D3A] bg-[#171821] px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-[#A9DFD8]/50 hover:text-white"
                      >
                        Module Guide
                        <ArrowRight className="h-3.5 w-3.5 text-[#A9DFD8]" />
                      </Link>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[#87888C]">
                      {mod.description}
                    </p>

                    {/* Progress bar */}
                    <div className="mt-4 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#171821]">
                        <div
                          className="h-full rounded-full bg-[#A9DFD8] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px] text-[#87888C] tabular-nums">
                        {modSolved}/{mod.problems.length}
                      </span>
                    </div>

                    {/* Problem rows */}
                    <div className="mt-4 divide-y divide-[#2C2D3A]/60 rounded-xl border border-[#2C2D3A] bg-[#171821]/60">
                      {mod.problems.map((prob) => {
                        const st =
                          statusByProblemId.get(prob.id) ?? "not_started";
                        return (
                          <Link
                            key={prob.id}
                            href={`/problems/${prob.slug}`}
                            className="group flex items-center justify-between gap-3 px-3.5 py-2.5 transition first:rounded-t-xl last:rounded-b-xl hover:bg-[#21222D]"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              {st === "solved_solo" ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                              ) : st === "solved_with_hints" ||
                                st === "solved_with_ai" ? (
                                <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
                              ) : (
                                <Circle className="h-4 w-4 shrink-0 text-zinc-600" />
                              )}
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-zinc-100 group-hover:text-[#A9DFD8]">
                                  {prob.leetcodeNumber
                                    ? `${prob.leetcodeNumber}. `
                                    : ""}
                                  {prob.title}
                                </p>
                                <p className="truncate text-[11px] text-[#87888C]">
                                  {prob.subPattern}
                                </p>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              <DifficultyBadge difficulty={prob.difficulty} />
                              <ArrowRight className="h-3.5 w-3.5 text-[#87888C] transition group-hover:translate-x-0.5 group-hover:text-[#A9DFD8]" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Upcoming Tracks (Roadmap Transparency) */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold tracking-wider text-[#87888C] uppercase">
          Upcoming Phases
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#2C2D3A]/80 bg-[#21222D]/60 p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-[#20AEF3]" />
                <h3 className="text-sm font-semibold text-white">
                  System Design Fundamentals &amp; Mini-Builds
                </h3>
              </div>
              <span className="rounded-md border border-[#20AEF3]/30 bg-[#20AEF3]/10 px-2 py-0.5 font-mono text-[10px] font-medium text-[#20AEF3]">
                Phase 2
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#87888C]">
              12 building-block modules (networking, estimation, caching,
              sharding, storage internals, locking &amp; idempotency) plus
              runnable pattern mini-builds.
            </p>
          </div>

          <div className="rounded-2xl border border-[#2C2D3A]/80 bg-[#21222D]/60 p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Network className="h-4 w-4 text-[#F2C8ED]" />
                <h3 className="text-sm font-semibold text-white">
                  High-Level Design (HLD) &amp; AI Interviewer
                </h3>
              </div>
              <span className="rounded-md border border-[#F2C8ED]/30 bg-[#F2C8ED]/10 px-2 py-0.5 font-mono text-[10px] font-medium text-[#F2C8ED]">
                Phase 3
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#87888C]">
              Structured 9-section design template, 45-minute interview pacing
              timer, architecture diagrams, and a gated AI Interviewer with
              Design Twins.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
