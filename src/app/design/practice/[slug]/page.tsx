import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DesignExerciseClient } from "@/components/design/DesignExerciseClient";
import { getAuthContext } from "@/lib/auth";
import { getCachedDesignModules } from "@/lib/curriculum-cache";
import { isSystemDesignEnabled } from "@/lib/feature-flags";
import { prisma } from "@/lib/prisma";
import type { DesignExercisePayload } from "@/types/design";

export const dynamic = "force-dynamic";

export default async function DesignPracticePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!isSystemDesignEnabled()) {
    redirect("/design");
  }

  const [{ slug }, { userId }] = await Promise.all([params, getAuthContext()]);
  const activeUserId = userId ?? "local-dev-user";

  const [exercise, allFundamentals] = await Promise.all([
    prisma.designExercise.findUnique({
      where: { slug },
      include: {
        module: {
          select: { slug: true, code: true, name: true },
        },
        submissions: {
          where: { userId: activeUserId },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    }),
    getCachedDesignModules("fundamentals"),
  ]);

  if (!exercise) {
    notFound();
  }

  const payload = JSON.parse(exercise.payloadJson) as DesignExercisePayload;
  const latest = exercise.submissions[0];
  const initialPassed =
    latest?.status === "reviewed_solo" || (latest?.score ?? 0) >= 100;

  const idx = allFundamentals.findIndex((m) => m.slug === exercise.module.slug);
  const nextModule =
    idx >= 0 && idx + 1 < allFundamentals.length
      ? {
          slug: allFundamentals[idx + 1].slug,
          code: allFundamentals[idx + 1].code,
          name: allFundamentals[idx + 1].name,
        }
      : null;

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <Link
          href={`/design/${exercise.module.slug}`}
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {exercise.module.code} · {exercise.module.name}
        </Link>

        <div className="mt-3 flex items-center gap-2">
          <span className="rounded-md border border-[#FEB95A]/35 bg-[#FEB95A]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FEB95A] uppercase">
            {exercise.module.code} · {exercise.kind}
          </span>
        </div>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
          {exercise.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
          {exercise.promptMd}
        </p>
      </div>

      <DesignExerciseClient
        exerciseSlug={exercise.slug}
        moduleSlug={exercise.module.slug}
        payload={payload}
        initialPassed={initialPassed}
        initialReferenceMd={latest ? exercise.referenceMd : null}
        nextModule={nextModule}
      />
    </main>
  );
}
