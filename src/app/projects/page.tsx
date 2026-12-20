import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { getAuthContext } from "@/lib/auth";
import { getCachedProjects } from "@/lib/curriculum-cache";
import { isSystemDesignEnabled } from "@/lib/feature-flags";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ProjectsCatalogPage() {
  if (!isSystemDesignEnabled()) {
    redirect("/design");
  }

  const [{ userId }, projects] = await Promise.all([
    getAuthContext(),
    getCachedProjects(),
  ]);
  const activeUserId = userId ?? "local-dev-user";

  const linkedSlugs = projects
    .map((p) => p.problemSlug)
    .filter((s): s is string => Boolean(s));

  const [submissions, linkedProblems] = await Promise.all([
    prisma.projectSubmission.findMany({
      where: { userId: activeUserId },
      select: { projectId: true, status: true, checklistJson: true },
    }),
    linkedSlugs.length > 0
      ? prisma.problem.findMany({
          where: { slug: { in: linkedSlugs } },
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

  const subByProjectId = new Map(submissions.map((s) => [s.projectId, s]));
  const runnerStatusBySlug = new Map(
    linkedProblems.map((p) => [p.slug, p.progress[0]?.status ?? "not_started"])
  );

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-5 py-8 sm:px-8">
      <header className="space-y-2">
        <p className="font-mono text-xs text-[#87888C]">
          Project-Based Learning
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Pattern Mini-Builds &amp; Track Capstones
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#87888C]">
          Turn DSA &amp; System Design concepts into real software. Complete
          runnable mini-builds verified by hidden tests, then ship full Track
          Capstones with optional AI GitHub repository reviews.
        </p>
      </header>

      {/* Clean Hairline List (Linear-style rows, no noisy card grid) */}
      <div className="divide-y divide-[#2C2D3A] border-y border-[#2C2D3A]">
        {projects.map((proj, idx) => {
          const sub = subByProjectId.get(proj.id);
          const runnerStatus = proj.problemSlug
            ? runnerStatusBySlug.get(proj.problemSlug) ?? "not_started"
            : "not_started";
          const isSolved =
            runnerStatus === "solved_solo" ||
            runnerStatus === "solved_with_hints" ||
            runnerStatus === "solved_with_ai";
          const totalItems = (JSON.parse(proj.checklistJson) as string[])
            .length;
          const checkedItems = sub?.checklistJson
            ? (JSON.parse(sub.checklistJson) as number[]).length
            : 0;

          return (
            <Link
              key={proj.id}
              href={`/projects/${proj.slug}`}
              className="group flex flex-col justify-between gap-3 py-5 transition hover:bg-[#21222D]/40 sm:flex-row sm:items-center sm:px-3"
            >
              <div className="flex min-w-0 items-start gap-4">
                <span className="mt-0.5 w-6 shrink-0 font-mono text-xs text-zinc-500">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-white group-hover:text-[#A9DFD8]">
                      {proj.title}
                    </h2>
                    <span className="font-mono text-[11px] text-[#87888C]">
                      · {proj.kind === "capstone" ? "Capstone" : "Mini-Build"} ·{" "}
                      {proj.linkedPatternSlug || proj.track}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#87888C]">
                    {proj.description}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-4 pl-10 sm:pl-0">
                <span className="font-mono text-[11px] text-[#87888C] tabular-nums">
                  {checkedItems}/{totalItems}
                </span>
                {isSolved ? (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#A9DFD8]">
                    <Check className="h-3.5 w-3.5" />
                    Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 group-hover:text-[#A9DFD8]">
                    Open
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
