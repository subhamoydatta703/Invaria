export default function PatternsLoading() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="space-y-2">
        <div className="h-7 w-64 animate-pulse rounded-lg bg-[#21222D]" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-[#21222D]" />
      </div>

      <div className="h-28 animate-pulse rounded-2xl bg-[#21222D] p-4" />

      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="space-y-4 rounded-2xl bg-[#21222D] p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="h-4 w-32 animate-pulse rounded bg-[#2B2B36]" />
                <div className="h-5 w-52 animate-pulse rounded bg-[#2B2B36]" />
                <div className="h-3.5 w-80 max-w-full animate-pulse rounded bg-[#2B2B36]" />
              </div>
              <div className="h-8 w-28 animate-pulse rounded-lg bg-[#2B2B36]" />
            </div>
            <div className="space-y-2 rounded-lg border border-[#2C2D3A] bg-[#171821] p-3">
              {Array.from({ length: 4 }).map((__, j) => (
                <div
                  key={j}
                  className="h-8 animate-pulse rounded bg-[#21222D]"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
