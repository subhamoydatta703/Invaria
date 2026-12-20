import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProjectChecklistClient } from "@/components/design/ProjectChecklistClient";
import { RichMarkdown } from "@/components/design/RichMarkdown";
import { getAuthContext } from "@/lib/auth";
import { isSystemDesignEnabled } from "@/lib/feature-flags";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!isSystemDesignEnabled()) {
    redirect("/design");
  }

  const [{ slug }, { userId }] = await Promise.all([params, getAuthContext()]);
  const activeUserId = userId ?? "local-dev-user";

  const project = await prisma.project.findUnique({
    where: { slug },
    include: {
      submissions: {
        where: { userId: activeUserId },
        take: 1,
      },
    },
  });

  if (!project) {
    notFound();
  }

  let runnerSolvedStatus = "not_started";
  if (project.problemSlug) {
    const prob = await prisma.problem.findUnique({
      where: { slug: project.problemSlug },
      select: {
        progress: {
          where: { userId: activeUserId },
          take: 1,
          select: { status: true },
        },
      },
    });
    runnerSolvedStatus = prob?.progress[0]?.status ?? "not_started";
  }

  const checklist = JSON.parse(project.checklistJson) as string[];
  const sub = project.submissions[0];
  const initialChecked = sub?.checklistJson
    ? (JSON.parse(sub.checklistJson) as number[])
    : [];
  let initialAiReviewMd: string | null = null;
  if (sub?.aiReviewJson) {
    try {
      const parsed = JSON.parse(sub.aiReviewJson) as { reviewMd?: string };
      initialAiReviewMd = parsed.reviewMd ?? null;
    } catch {
      initialAiReviewMd = null;
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-8 px-5 py-8 sm:px-8">
      <header className="space-y-3">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs text-[#87888C] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Mini-Builds
        </Link>

        <p className="font-mono text-xs text-[#87888C]">
          {project.kind === "capstone" ? "Track Capstone" : "Mini-Build"} ·{" "}
          {project.linkedPatternSlug || project.track}
        </p>

        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {project.title}
        </h1>
        <p className="text-sm leading-relaxed text-[#87888C]">
          {project.description}
        </p>
      </header>

      {/* Clean Spec */}
      <section className="border-t border-[#2C2D3A] pt-6">
        <RichMarkdown content={project.specMd} />
      </section>

      <ProjectChecklistClient
        projectSlug={project.slug}
        projectKind={project.kind}
        checklist={checklist}
        initialChecked={initialChecked}
        problemSlug={project.problemSlug}
        runnerSolvedStatus={runnerSolvedStatus}
        referenceMd={project.referenceMd}
        initialRepoUrl={sub?.repoUrl ?? null}
        initialAiReviewMd={initialAiReviewMd}
      />
    </main>
  );
}
