import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  Brain,
  Clock,
  Flame,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { ActivityHeatmap } from "@/components/ActivityHeatmap";
import {
  ActivityWaveChart,
  PatternLevelBars,
  SoloMasteryGauge,
} from "@/components/dashboard/DashboardCharts";
import { getAuthContext } from "@/lib/auth";
import { getCachedCurriculumSummary } from "@/lib/curriculum-cache";
import { prisma } from "@/lib/prisma";
import DashboardLoading from "./loading";

export const dynamic = "force-dynamic";

function getLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const ROW_ACCENTS = [
  {
    bar: "#FEB95A",
    badge: "border-[#FEB95A]/40 bg-[#FEB95A]/10 text-[#FEB95A]",
  },
  {
    bar: "#A9DFD8",
    badge: "border-[#A9DFD8]/40 bg-[#A9DFD8]/10 text-[#A9DFD8]",
  },
  {
    bar: "#20AEF3",
    badge: "border-[#20AEF3]/40 bg-[#20AEF3]/10 text-[#20AEF3]",
  },
  {
    bar: "#F2C8ED",
    badge: "border-[#F2C8ED]/40 bg-[#F2C8ED]/10 text-[#F2C8ED]",
  },
];

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const [{ userId, email }, patterns] = await Promise.all([
    getAuthContext(),
    getCachedCurriculumSummary(),
  ]);
  const activeUserId = userId ?? "local-dev-user";

  const [progressRows, activities] = await Promise.all([
    prisma.problemProgress.findMany({
      where: { userId: activeUserId },
      select: {
        problemId: true,
        status: true,
        needsTwinVerification: true,
      },
    }),
    prisma.dailyActivity.findMany({
      where: { userId: activeUserId },
      orderBy: { date: "asc" },
      select: {
        date: true,
        problemsAttempted: true,
        problemsSolvedSolo: true,
        problemsSolvedAssisted: true,
        studySeconds: true,
        submissionsCount: true,
      },
    }),
  ]);

  const progressByProblemId = new Map(
    progressRows.map((row) => [row.problemId, row])
  );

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
      const prog = progressByProblemId.get(prob.id);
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

  // Streak calculation
  const activityByDate = new Map(activities.map((a) => [a.date, a]));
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

  // Last 7 days series for dual wave chart
  const soloSeries: number[] = [];
  const assistedSeries: number[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const row = activityByDate.get(getLocalDateKey(d));
    soloSeries.push(row?.problemsSolvedSolo ?? 0);
    assistedSeries.push(row?.problemsSolvedAssisted ?? 0);
  }

  // Step 10 Verification Queue
  const verificationQueue: Array<{
    sourceTitle: string;
    patternName: string;
    twinSlug: string;
    twinTitle: string;
  }> = [];

  for (const pat of patterns) {
    for (const prob of pat.problems) {
      const prog = progressByProblemId.get(prob.id);
      if (prog?.needsTwinVerification && prob.twinProblemSlug) {
        const twin = problemLookup.get(prob.twinProblemSlug);
        if (twin && twin.status !== "solved_solo") {
          verificationQueue.push({
            sourceTitle: prob.title,
            patternName: pat.name,
            twinSlug: twin.slug,
            twinTitle: twin.title,
          });
        }
      }
    }
  }

  const totalSolved = solvedSolo + solvedAssisted;
  const soloRate =
    totalSolved > 0 ? Math.round((solvedSolo / totalSolved) * 100) : 0;

  const levelBars = patterns.slice(0, 6).map((pat) => ({
    label: pat.name.split(" ")[0],
    solved: pat.problems.filter(
      (p) => progressByProblemId.get(p.id)?.status === "solved_solo"
    ).length,
    total: pat.problems.length,
  }));

  const topPatterns = patterns.slice(0, 6);

  return (
    <main className="mx-auto max-w-[1400px] space-y-5 p-4 sm:p-6">
      {/* Row 1: Today's Mastery (8 cols) + Pattern Levels Bar Chart (4 cols) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl bg-[#21222D] p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-base font-bold text-white">
                Today&apos;s Mastery
              </h1>
              <p className="mt-0.5 text-xs text-[#87888C]">
                10-Step Deliberate Practice Summary
                {email && (
                  <span className="ml-2 font-mono text-[11px] text-[#A9DFD8]">
                    · {email}
                  </span>
                )}
              </p>
            </div>
            <Link
              href="/patterns"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#A9DFD8] px-3.5 py-1.5 text-xs font-semibold text-[#171821] transition hover:opacity-90"
            >
              Start Practice
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* 4 Recessed KPI Cards matching Figma's 4 semantic accents */}
          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            <div className="flex flex-col justify-between rounded-xl bg-[#171821] p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FEB95A]/15 text-[#FEB95A]">
                <Flame className="h-5 w-5" />
              </span>
              <div className="mt-3.5">
                <p className="text-xl font-bold text-white tabular-nums">
                  {currentStreak}d
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#D2D2D6]">
                  Current Streak
                </p>
                <p className="mt-1.5 text-[11px] font-medium text-[#FEB95A]">
                  Consistency active
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl bg-[#171821] p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#A9DFD8]/15 text-[#A9DFD8]">
                <Trophy className="h-5 w-5" />
              </span>
              <div className="mt-3.5">
                <p className="text-xl font-bold text-white tabular-nums">
                  {solvedSolo}
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#D2D2D6]">
                  Solved Solo
                </p>
                <p className="mt-1.5 text-[11px] font-medium text-[#A9DFD8]">
                  {soloRate}% solo rate
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl bg-[#171821] p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F2C8ED]/15 text-[#F2C8ED]">
                <Brain className="h-5 w-5" />
              </span>
              <div className="mt-3.5">
                <p className="text-xl font-bold text-white tabular-nums">
                  {solvedAssisted}
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#D2D2D6]">
                  Hints / AI Assisted
                </p>
                <p className="mt-1.5 text-[11px] font-medium text-[#F2C8ED]">
                  {verificationQueue.length} twin pending
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl bg-[#171821] p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#20AEF3]/15 text-[#20AEF3]">
                <Clock className="h-5 w-5" />
              </span>
              <div className="mt-3.5">
                <p className="text-xl font-bold text-white tabular-nums">
                  {totalStudyMinutes}m
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#D2D2D6]">
                  Deep Focus Time
                </p>
                <p className="mt-1.5 text-[11px] font-medium text-[#20AEF3]">
                  {totalProblems} total reps
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4">
          <PatternLevelBars items={levelBars} />
        </div>
      </section>

      {/* Row 2: Top Patterns Table (8 cols) + 7-Day Momentum Dual Wave Chart (4 cols) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl bg-[#21222D] p-5 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">
              Core Patterns Roadmap
            </h2>
            <Link
              href="/patterns"
              className="text-xs font-medium text-[#A9DFD8] hover:underline"
            >
              View all {patterns.length} patterns →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#2C2D3A] text-[11px] font-medium text-[#87888C]">
                  <th className="w-10 pb-3 pr-3 font-medium">#</th>
                  <th className="pb-3 pr-4 font-medium">Pattern</th>
                  <th className="w-44 pb-3 pr-4 font-medium">Mastery</th>
                  <th className="hidden pb-3 pr-4 text-right font-medium sm:table-cell">
                    Reps
                  </th>
                  <th className="w-20 pb-3 text-right font-medium">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2C2D3A]/60">
                {topPatterns.map((pat, idx) => {
                  const accent = ROW_ACCENTS[idx % ROW_ACCENTS.length];
                  const total = pat.problems.length;
                  const solved = pat.problems.filter((p) => {
                    const st = progressByProblemId.get(p.id)?.status;
                    return (
                      st === "solved_solo" ||
                      st === "solved_with_hints" ||
                      st === "solved_with_ai"
                    );
                  }).length;
                  const pct =
                    total > 0 ? Math.round((solved / total) * 100) : 0;

                  return (
                    <tr
                      key={pat.id}
                      className="group transition hover:bg-[#171821]/50"
                    >
                      <td className="py-3.5 pr-3 font-mono text-[#87888C] tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </td>
                      <td className="py-3.5 pr-4">
                        <Link
                          href={`/patterns/${pat.slug}`}
                          className="font-medium text-white transition group-hover:text-[#A9DFD8]"
                        >
                          {pat.name}
                        </Link>
                      </td>
                      <td className="w-44 py-3.5 pr-4">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#2B2B36]">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${Math.max(pct, solved > 0 ? 8 : 0)}%`,
                              backgroundColor: accent.bar,
                            }}
                          />
                        </div>
                      </td>
                      <td className="hidden py-3.5 pr-4 text-right font-mono text-[11px] text-[#87888C] tabular-nums sm:table-cell">
                        {solved}/{total}
                      </td>
                      <td className="py-3.5 text-right">
                        <span
                          className={`inline-block min-w-[44px] rounded-md border px-2 py-0.5 text-center font-mono text-[11px] font-medium tabular-nums ${accent.badge}`}
                        >
                          {pct}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4">
          <ActivityWaveChart
            soloSeries={soloSeries}
            assistedSeries={assistedSeries}
            totalSolo={solvedSolo}
            totalAssisted={solvedAssisted}
          />
        </div>
      </section>

      {/* Row 3: Solo Mastery Gauge (4 cols) + Consistency Heatmap (8 cols) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SoloMasteryGauge
            soloRate={soloRate}
            totalSolved={totalSolved}
            totalProblems={totalProblems}
          />
        </div>

        <div className="lg:col-span-8">
          <ActivityHeatmap activities={activities} />
        </div>
      </section>

      {/* Step 10 Verification Queue Banner */}
      {verificationQueue.length > 0 && (
        <section className="rounded-2xl border border-[#FEB95A]/30 bg-[#21222D] p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#FEB95A]" />
              <h2 className="text-sm font-semibold text-white">
                Step 10 Verification Queue ({verificationQueue.length} pending)
              </h2>
            </div>
            <span className="text-xs text-[#87888C]">
              Solve solo to confirm mastery
            </span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {verificationQueue.map((item) => (
              <div
                key={`${item.sourceTitle}-${item.twinSlug}`}
                className="flex items-center justify-between gap-3 rounded-xl bg-[#171821] p-3.5"
              >
                <div className="min-w-0">
                  <p className="text-[11px] text-[#FEB95A]">
                    {item.patternName} · After {item.sourceTitle}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-white">
                    {item.twinTitle}
                  </p>
                </div>
                <Link
                  href={`/problems/${item.twinSlug}`}
                  className="shrink-0 rounded-lg bg-[#FEB95A] px-3 py-1.5 text-xs font-semibold text-[#171821] transition hover:opacity-90"
                >
                  Prove Solo →
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
