import { PatternsCatalogClient } from "@/components/PatternsCatalogClient";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PatternsIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ userId }, sp] = await Promise.all([getAuthContext(), searchParams]);
  const activeUserId = userId ?? "local-dev-user";

  const patterns = await prisma.pattern.findMany({
    orderBy: { orderIndex: "asc" },
    include: {
      problems: {
        orderBy: { orderInPattern: "asc" },
        include: {
          progress: { where: { userId: activeUserId }, take: 1 },
        },
      },
    },
  });

  const serialized = patterns.map((pat) => ({
    id: pat.id,
    slug: pat.slug,
    name: pat.name,
    category: pat.category,
    description: pat.description,
    problems: pat.problems.map((prob) => ({
      id: prob.id,
      slug: prob.slug,
      title: prob.title,
      difficulty: prob.difficulty,
      subPattern: prob.subPattern,
      leetcodeNumber: prob.leetcodeNumber,
      timeComplexity: prob.timeComplexity,
      spaceComplexity: prob.spaceComplexity,
      orderInPattern: prob.orderInPattern,
      status: prob.progress[0]?.status ?? "not_started",
    })),
  }));

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          DSA Pattern Curriculum
        </h1>
        <p className="mt-1 text-sm text-[#87888C]">
          16 patterns · 189 progressive problems ordered Basic → Easy → Medium →
          Hard.
        </p>
      </div>

      <PatternsCatalogClient
        patterns={serialized}
        initialQuery={sp.q ?? ""}
      />
    </main>
  );
}
