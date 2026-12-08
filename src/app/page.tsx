import Link from "next/link";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import { ActivityHeatmap } from "@/components/ActivityHeatmap";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function getLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default async function DashboardPage() {
  const { userId, email } = await getAuthContext();
  const activeUserId = userId ?? "local-dev-user";

  const [patterns, activities, recentAttempts] = await Promise.all([
    prisma.pattern.findMany({
      orderBy: { orderIndex: "asc" },
      include: {
        problems: {
          orderBy: { orderInPattern: "asc" },
          include: {
            progress: { where: { userId: activeUserId }, take: 1 },
          },
        },
      },
    }),
    prisma.dailyActivity.findMany({
      where: { userId: activeUserId },
      orderBy: { date: "asc" },
    }),
    prisma.attempt.findMany({
      where: { userId: activeUserId },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        problem: { select: { slug: true, title: true, difficulty: true } },
      },
    }),
  ]);

  let totalProblems = 0;
  let solvedSolo = 0;
  let solvedAssisted = 0;

  const problemLookup = new Map<
    string,
    { slug: string; title: string; difficulty: string; status: string }
  >();

  for (const pat of patterns) {
    for (const prob of pat.problems) {
      totalProblems++;
      const prog = prob.progress[0];
      const status = prog?.status ?? "not_started";
      if (status === "solved_solo") solvedSolo++;
      else if (status === "solved_with_hints" || status === "solved_with_ai") {
        solvedAssisted++;
      }
      problemLookup.set(prob.slug, {
        slug: prob.slug,
        title: prob.title,
        difficulty: prob.difficulty,
        status,
      });
    }
  }

  const totalStudySeconds = activities.reduce(
    (sum, a) => sum + a.studySeconds,
    0
  );
  const totalStudyMinutes = Math.round(totalStudySeconds / 60);

  // Compute current streak
  const activeDates = new Set(
    activities
      .filter(
        (a) =>
          a.submissionsCount > 0 ||
          a.studySeconds >= 60 ||
          a.problemsAttempted > 0
      )
      .map((a) => a.date)
  );
  let currentStreak = 0;
  const cursor = new Date();
  if (!activeDates.has(getLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (activeDates.has(getLocalDateKey(cursor))) {
    currentStreak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Step 10 Verification Queue
  const verificationQueue: Array<{
    sourceTitle: string;
    sourceStatus: string;
    patternName: string;
    twinSlug: string;
    twinTitle: string;
    twinDifficulty: string;
  }> = [];

  for (const pat of patterns) {
    for (const prob of pat.problems) {
      const prog = prob.progress[0];
      if (prog?.needsTwinVerification && prob.twinProblemSlug) {
        const twin = problemLookup.get(prob.twinProblemSlug);
        if (twin && twin.status !== "solved_solo") {
          verificationQueue.push({
            sourceTitle: prob.title,
            sourceStatus: prog.status,
            patternName: pat.name,
            twinSlug: twin.slug,
            twinTitle: twin.title,
            twinDifficulty: twin.difficulty,
          });
        }
      }
    }
  }

  const totalSolved = solvedSolo + solvedAssisted;
  const soloRate =
    totalSolved > 0 ? Math.round((solvedSolo / totalSolved) * 100) : 0;

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-xs font-medium tracking-wider text-emerald-400 uppercase">
              10-Step Deliberate Practice
            </p>
            {email && (
              <span className="rounded-full border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[11px] text-zinc-400">
                {email}
              </span>
            )}
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
            Pattern Mastery Command Center
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Struggle solo for 30–45 min, unlock hints sparingly, interrogate the
            invariant with AI, then prove mastery on a pattern twin.
          </p>
        </div>

        <Link
          href="/patterns"
          className="inline-flex items-center gap-2 self-start rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 sm:self-auto"
        >
          Explore All Patterns
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      {/* Stats Strip */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Current Streak</span>
            <Flame className="h-4 w-4 text-orange-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-zinc-50">
              {currentStreak}
            </span>
            <span className="text-xs text-zinc-500">
              {currentStreak === 1 ? "day" : "days"}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Solved Solo</span>
            <Trophy className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-zinc-50">
              {solvedSolo}
              <span className="text-sm font-normal text-zinc-500">
                /{totalProblems}
              </span>
            </span>
            {totalSolved > 0 && (
              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                {soloRate}% solo
              </span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Assisted (Hints/AI)</span>
            <Brain className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-zinc-50">
              {solvedAssisted}
            </span>
            <span className="text-xs text-zinc-500">
              {verificationQueue.length} awaiting twin
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Deep Focus Time</span>
            <Clock className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-zinc-50">
              {totalStudyMinutes}
            </span>
            <span className="text-xs text-zinc-500">mins logged</span>
          </div>
        </div>
      </section>

      {/* Consistency Heatmap */}
      <ActivityHeatmap activities={activities} />

      {/* Step 10 Verification Queue */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-zinc-100">
              Step 10 Verification Queue
            </h2>
          </div>
          <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 font-mono text-[11px] text-zinc-400">
            {verificationQueue.length} pending
          </span>
        </div>

        {verificationQueue.length === 0 ? (
          <p className="text-xs leading-relaxed text-zinc-400">
            No pending pattern twins right now. Whenever you solve a problem
            using hints or the AI Deep-Dive Tutor, Invaria automatically queues
            a sibling problem from the exact same pattern here so you can prove
            you mastered it solo.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {verificationQueue.map((item) => (
              <div
                key={`${item.sourceTitle}-${item.twinSlug}`}
                className="flex items-center justify-between gap-4 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] text-amber-300">
                    <span>{item.patternName}</span>
                    <span>·</span>
                    <span>After {item.sourceTitle}</span>
                  </div>
                  <p className="mt-0.5 truncate text-sm font-semibold text-zinc-100">
                    {item.twinTitle}
                  </p>
                  <span className="text-[11px] text-zinc-400">
                    Solve without hints or AI to clear verification
                  </span>
                </div>
                <Link
                  href={`/problems/${item.twinSlug}`}
                  className="shrink-0 rounded-md bg-amber-400 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-amber-300"
                >
                  Prove Solo →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Pattern Mastery Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-emerald-400" />
            <h2 className="text-base font-semibold text-zinc-100">
              Pattern Mastery Roadmap
            </h2>
          </div>
          <span className="text-xs text-zinc-500">
            {patterns.length} core patterns · {totalProblems} curated problems
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {patterns.map((pat) => {
            const total = pat.problems.length;
            const solo = pat.problems.filter(
              (p) => p.progress[0]?.status === "solved_solo"
            ).length;
            const assisted = pat.problems.filter(
              (p) =>
                p.progress[0]?.status === "solved_with_hints" ||
                p.progress[0]?.status === "solved_with_ai"
            ).length;
            const soloPct = total > 0 ? (solo / total) * 100 : 0;
            const assistedPct = total > 0 ? (assisted / total) * 100 : 0;
            const nextProb =
              pat.problems.find(
                (p) => !p.progress[0] || p.progress[0].status !== "solved_solo"
              ) ?? pat.problems[0];

            return (
              <div
                key={pat.id}
                className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 transition hover:border-zinc-700"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-medium tracking-wide text-zinc-400 uppercase">
                      {pat.category}
                    </span>
                    <span className="font-mono text-xs text-zinc-400">
                      <span className="text-emerald-400">{solo}</span>
                      {assisted > 0 && (
                        <span className="text-amber-400">+{assisted}</span>
                      )}
                      /{total}
                    </span>
                  </div>

                  <Link
                    href={`/patterns/${pat.slug}`}
                    className="mt-2.5 block text-base font-semibold text-zinc-100 transition hover:text-emerald-400"
                  >
                    {pat.name}
                  </Link>

                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                    {pat.mentalModel}
                  </p>

                  {/* Split progress bar: Emerald = Solo, Amber = Assisted */}
                  <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div className="flex h-full">
                      <div
                        className="bg-emerald-500 transition-all"
                        style={{ width: `${soloPct}%` }}
                      />
                      <div
                        className="bg-amber-400 transition-all"
                        style={{ width: `${assistedPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-800/80 pt-3 text-xs">
                  <Link
                    href={`/patterns/${pat.slug}`}
                    className="text-zinc-400 transition hover:text-zinc-200"
                  >
                    Blueprint & Templates
                  </Link>
                  {nextProb && (
                    <Link
                      href={`/problems/${nextProb.slug}`}
                      className="inline-flex items-center gap-1 font-medium text-emerald-400 transition hover:text-emerald-300"
                    >
                      Practice
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Submissions */}
      {recentAttempts.length > 0 && (
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-zinc-100">
              Recent Submissions
            </h2>
          </div>
          <div className="divide-y divide-zinc-800/80">
            {recentAttempts.map((att) => (
              <div
                key={att.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2
                    className={`h-4 w-4 ${
                      att.status === "solved_solo"
                        ? "text-emerald-400"
                        : att.status.startsWith("solved")
                          ? "text-amber-400"
                          : "text-zinc-600"
                    }`}
                  />
                  <Link
                    href={`/problems/${att.problem.slug}`}
                    className="font-medium text-zinc-200 hover:text-emerald-400"
                  >
                    {att.problem.title}
                  </Link>
                  <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 uppercase">
                    {att.language}
                  </span>
                </div>

                <div className="flex items-center gap-3 font-mono text-[11px] text-zinc-400">
                  <span>
                    {att.passedTests}/{att.totalTests} passed
                  </span>
                  <span>{att.runtimeMs}ms</span>
                  <span
                    className={
                      att.status === "solved_solo"
                        ? "text-emerald-400"
                        : att.status.startsWith("solved")
                          ? "text-amber-400"
                          : "text-zinc-500"
                    }
                  >
                    {att.status.replaceAll("_", " ")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
