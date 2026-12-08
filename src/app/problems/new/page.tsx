import { prisma } from "@/lib/prisma";
import { NewProblemForm } from "@/components/NewProblemForm";

export const dynamic = "force-dynamic";

export default async function NewProblemPage() {
  const patterns = await prisma.pattern.findMany({
    orderBy: { orderIndex: "asc" },
    select: { slug: true, name: true },
  });

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-50">
          Add Custom Problem
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Expand any pattern with your own LeetCode problem, progressive hints,
          and runnable Java / TypeScript / Python test cases.
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
        <NewProblemForm patterns={patterns} />
      </div>
    </main>
  );
}
