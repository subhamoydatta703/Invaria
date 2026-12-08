import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Compass,
  ExternalLink,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { PatternTemplateTabs } from "@/components/PatternTemplateTabs";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PatternDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const pattern = await prisma.pattern.findUnique({
    where: { slug },
    include: {
      problems: {
        orderBy: { orderInPattern: "asc" },
        include: { progress: true },
      },
    },
  });

  if (!pattern) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <Link
          href="/patterns"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Patterns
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

      {/* Problem Ladder */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-zinc-200">
          Pattern Problem Ladder ({pattern.problems.length})
        </h2>

        <div className="space-y-2.5">
          {pattern.problems.map((prob, idx) => {
            const st = prob.progress?.status ?? "not_started";
            return (
              <div
                key={prob.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 transition hover:border-zinc-700"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    {st === "solved_solo" ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : st === "solved_with_hints" ||
                      st === "solved_with_ai" ? (
                      <Sparkles className="h-4 w-4 text-amber-400" />
                    ) : (
                      <Circle className="h-4 w-4 text-zinc-600" />
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-zinc-500">
                        {idx + 1}.
                      </span>
                      <Link
                        href={`/problems/${prob.slug}`}
                        className="text-sm font-semibold text-zinc-100 hover:text-emerald-400"
                      >
                        {prob.title}
                      </Link>
                      {prob.leetcodeNumber && (
                        <span className="font-mono text-[11px] text-zinc-500">
                          LC #{prob.leetcodeNumber}
                        </span>
                      )}
                      <span
                        className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${
                          prob.difficulty === "Easy"
                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                            : prob.difficulty === "Medium"
                              ? "border-amber-500/20 bg-amber-500/10 text-amber-400"
                              : "border-rose-500/20 bg-rose-500/10 text-rose-400"
                        }`}
                      >
                        {prob.difficulty}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">
                      Target: {prob.timeComplexity} time · {prob.spaceComplexity}{" "}
                      space
                      {st !== "not_started" && (
                        <span className="ml-2 text-zinc-500">
                          · Status: {st.replaceAll("_", " ")}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {prob.leetcodeUrl && (
                    <a
                      href={prob.leetcodeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-800 px-2.5 py-1.5 text-xs text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
                    >
                      LeetCode
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <Link
                    href={`/problems/${prob.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400"
                  >
                    Open Workspace
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
