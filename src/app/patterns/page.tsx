import { PatternsCatalogClient } from "@/components/PatternsCatalogClient";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function PatternsIndexPage() {
  const { userId } = await getAuthContext();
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
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-50">
          DSA Pattern Curriculum
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Ordered from Basic → Easy → Medium → Hard within every pattern so each
          problem builds on the previous invariant and introduces a new twist.
        </p>
      </div>

      <PatternsCatalogClient patterns={serialized} />
    </main>
  );
}
