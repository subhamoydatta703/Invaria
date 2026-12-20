export default function SystemDesignLoading() {
  return (
    <main className="mx-auto max-w-6xl space-y-8 p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="h-5 w-40 animate-pulse rounded-full bg-[#21222D]" />
          <div className="h-8 w-56 animate-pulse rounded-lg bg-[#21222D]" />
          <div className="h-4 w-96 max-w-full animate-pulse rounded bg-[#21222D]" />
        </div>
        <div className="h-16 w-64 animate-pulse rounded-2xl bg-[#21222D]" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="h-80 animate-pulse rounded-2xl border border-[#2C2D3A] bg-[#21222D]"
          />
        ))}
      </div>
    </main>
  );
}
