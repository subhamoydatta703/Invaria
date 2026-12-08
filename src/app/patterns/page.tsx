import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const cls =
    difficulty === "Easy"
      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
      : difficulty === "Medium"
        ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
        : "bg-rose-500/10 text-rose-400 border-rose-500/20";
  return (
    <span
      className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium ${cls}`}
    >
      {difficulty}
    </span>
  );
}

export default async function PatternsIndexPage() {
  const patterns = await prisma.pattern.findMany({
    orderBy: { orderIndex: "asc" },
    include: {
      problems: {
        orderBy: { orderInPattern: "asc" },
        include: { progress: true },
      },
    },
  });

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-50">
          DSA Pattern Curriculum
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Master one invariant at a time. Each pattern includes its mental
          model, canonical Java/TypeScript/Python template, and paired
          verification problems.
        </p>
      </div>

      <div className="space-y-4">
        {patterns.map((pat, idx) => (
          <section
            key={pat.id}
            className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-emerald-400">
                    #{String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-400 uppercase">
                    {pat.category}
                  </span>
                </div>
                <Link
                  href={`/patterns/${pat.slug}`}
                  className="mt-1 block text-lg font-semibold text-zinc-100 hover:text-emerald-400"
                >
                  {pat.name}
                </Link>
                <p className="mt-1 max-w-2xl text-xs text-zinc-400">
                  {pat.description}
                </p>
              </div>

              <Link
                href={`/patterns/${pat.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/80 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
              >
                Open Blueprint
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 divide-y divide-zinc-800/70 rounded-lg border border-zinc-800/80 bg-zinc-950/60">
              {pat.problems.map((prob) => {
                const st = prob.progress?.status ?? "not_started";
                return (
                  <Link
                    key={prob.id}
                    href={`/problems/${prob.slug}`}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs transition hover:bg-zinc-900/80"
                  >
                    <div className="flex items-center gap-3">
                      {st === "solved_solo" ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : st === "solved_with_hints" ||
                        st === "solved_with_ai" ? (
                        <Sparkles className="h-4 w-4 text-amber-400" />
                      ) : (
                        <Circle className="h-4 w-4 text-zinc-600" />
                      )}

                      {prob.leetcodeNumber && (
                        <span className="font-mono text-zinc-500">
                          LC {prob.leetcodeNumber}
                        </span>
                      )}

                      <span className="font-medium text-zinc-200">
                        {prob.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="hidden font-mono text-[11px] text-zinc-500 sm:inline">
                        {prob.timeComplexity} · {prob.spaceComplexity}
                      </span>
                      <DifficultyBadge difficulty={prob.difficulty} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
