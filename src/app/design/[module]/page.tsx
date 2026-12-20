import { notFound, redirect } from "next/navigation";
import { DesignModuleWorkspace } from "@/components/design/DesignModuleWorkspace";
import { getAuthContext } from "@/lib/auth";
import {
  getCachedDesignModuleDetail,
  getCachedDesignModules,
} from "@/lib/curriculum-cache";
import { getDesignResources } from "@/lib/design-resources";
import { isSystemDesignEnabled } from "@/lib/feature-flags";
import { prisma } from "@/lib/prisma";
import type { DesignExercisePayload } from "@/types/design";

export const dynamic = "force-dynamic";

export default async function DesignModuleDetailPage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  if (!isSystemDesignEnabled()) {
    redirect("/design");
  }

  const [{ module: slug }, { userId }, fundamentals] = await Promise.all([
    params,
    getAuthContext(),
    getCachedDesignModules("fundamentals"),
  ]);
  const activeUserId = userId ?? "local-dev-user";

  const mod = await getCachedDesignModuleDetail(slug);
  if (!mod) {
    notFound();
  }

  const lesson = mod.lessons[0] ?? null;
  const exerciseRow = mod.exercises[0] ?? null;

  const [lessonProg, exerciseSub] = await Promise.all([
    lesson
      ? prisma.designLessonProgress.findUnique({
          where: {
            userId_lessonId: { userId: activeUserId, lessonId: lesson.id },
          },
          select: { completed: true, customVideoUrl: true },
        })
      : null,
    exerciseRow
      ? prisma.designSubmission.findFirst({
          where: { userId: activeUserId, exerciseId: exerciseRow.id },
          orderBy: { createdAt: "desc" },
          select: { status: true, score: true },
        })
      : null,
  ]);

  const idx = fundamentals.findIndex((f) => f.slug === mod.slug);
  const prevMod = idx > 0 ? fundamentals[idx - 1] : null;
  const nextMod =
    idx >= 0 && idx + 1 < fundamentals.length ? fundamentals[idx + 1] : null;

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <DesignModuleWorkspace
        module={{
          slug: mod.slug,
          code: mod.code,
          name: mod.name,
          description: mod.description,
          coreTradeoff: mod.coreTradeoff,
          invariaNote: mod.invariaNote,
          linkedLldSlug: mod.linkedLldSlug,
        }}
        lesson={
          lesson
            ? {
                slug: lesson.slug,
                title: lesson.title,
                contentMd: lesson.contentMd,
                diagramMermaid: lesson.diagramMermaid,
                completed: lessonProg?.completed ?? false,
                customVideoUrl: lessonProg?.customVideoUrl ?? null,
              }
            : null
        }
        exercise={
          exerciseRow
            ? {
                slug: exerciseRow.slug,
                title: exerciseRow.title,
                kind: exerciseRow.kind,
                promptMd: exerciseRow.promptMd,
                payload: JSON.parse(
                  exerciseRow.payloadJson
                ) as DesignExercisePayload,
                passed:
                  exerciseSub?.status === "reviewed_solo" ||
                  (exerciseSub?.score ?? 0) >= 100,
                unlockedReferenceMd: exerciseSub ? exerciseRow.referenceMd : null,
              }
            : null
        }
        resources={getDesignResources(mod.slug)}
        prevModule={
          prevMod
            ? { slug: prevMod.slug, code: prevMod.code, name: prevMod.name }
            : null
        }
        nextModule={
          nextMod
            ? { slug: nextMod.slug, code: nextMod.code, name: nextMod.name }
            : null
        }
      />
    </main>
  );
}
