import { redirect } from "next/navigation";
import { NewProblemForm } from "@/components/NewProblemForm";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NewProblemPage() {
  const { userId, clerkEnabled } = await getAuthContext();
  if (clerkEnabled && !userId) {
    redirect("/sign-in");
  }

  const patterns = await prisma.pattern.findMany({
    orderBy: { orderIndex: "asc" },
    select: { slug: true, name: true },
  });

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-50">
          Import Problem by URL
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Paste any LeetCode or NeetCode link — Invaria automatically builds the
          progressive hints, Java / TypeScript / Python starter code, and
          executable test cases for you.
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
        <NewProblemForm patterns={patterns} />
      </div>
    </main>
  );
}
