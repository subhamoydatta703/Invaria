import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DesignLessonClient } from "@/components/design/DesignLessonClient";
import { getAuthContext } from "@/lib/auth";
import { getDesignResources } from "@/lib/design-resources";
import { isSystemDesignEnabled } from "@/lib/feature-flags";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DesignLessonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!isSystemDesignEnabled()) {
    redirect("/design");
  }

  const [{ slug }, { userId }] = await Promise.all([params, getAuthContext()]);
  const activeUserId = userId ?? "local-dev-user";

  const lesson = await prisma.designLesson.findUnique({
    where: { slug },
    include: {
      module: {
        include: {
          exercises: {
            orderBy: { orderIndex: "asc" },
            take: 1,
            select: { slug: true, title: true, kind: true },
          },
        },
      },
      progress: {
        where: { userId: activeUserId },
        take: 1,
      },
    },
  });

  if (!lesson) {
    notFound();
  }

  const prog = lesson.progress[0];
  const resources = getDesignResources(lesson.module.slug);

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <Link
          href={`/design/${lesson.module.slug}`}
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {lesson.module.code} · {lesson.module.name}
        </Link>

        <div className="mt-3 flex items-center gap-2">
          <span className="rounded-md border border-[#A9DFD8]/35 bg-[#A9DFD8]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#A9DFD8] uppercase">
            {lesson.module.code} · Lesson
          </span>
        </div>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {lesson.title}
        </h1>
      </div>

      <DesignLessonClient
        lessonSlug={lesson.slug}
        lessonTitle={lesson.title}
        contentMd={lesson.contentMd}
        diagramMermaid={lesson.diagramMermaid}
        invariaNote={lesson.module.invariaNote}
        resources={resources}
        initialCompleted={prog?.completed ?? false}
        initialCustomVideoUrl={prog?.customVideoUrl ?? null}
        nextExercise={lesson.module.exercises[0] ?? null}
        linkedLldSlug={lesson.module.linkedLldSlug}
      />
    </main>
  );
}
