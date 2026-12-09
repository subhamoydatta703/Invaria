export default function PatternDetailLoading() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="space-y-3">
        <div className="h-4 w-28 animate-pulse rounded bg-[#21222D]" />
        <div className="h-8 w-64 animate-pulse rounded-lg bg-[#21222D]" />
        <div className="h-4 w-full max-w-2xl animate-pulse rounded bg-[#21222D]" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-28 animate-pulse rounded-xl bg-[#21222D]" />
        <div className="h-28 animate-pulse rounded-xl bg-[#21222D]" />
      </div>

      <div className="h-48 animate-pulse rounded-2xl bg-[#21222D]" />

      <div className="space-y-2.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-2xl bg-[#21222D]"
          />
        ))}
      </div>
    </main>
  );
}
