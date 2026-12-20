export default function ProjectsLoading() {
  return (
    <main className="mx-auto max-w-4xl space-y-8 px-5 py-8 sm:px-8">
      <div className="space-y-2.5">
        <div className="h-3.5 w-36 animate-pulse rounded bg-[#21222D]" />
        <div className="h-8 w-56 animate-pulse rounded-lg bg-[#21222D]" />
        <div className="h-4 w-full max-w-lg animate-pulse rounded bg-[#21222D]" />
      </div>
      <div className="divide-y divide-[#2C2D3A] border-y border-[#2C2D3A]">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center justify-between py-5">
            <div className="space-y-2">
              <div className="h-4 w-56 animate-pulse rounded bg-[#21222D]" />
              <div className="h-3.5 w-80 max-w-full animate-pulse rounded bg-[#21222D]" />
            </div>
            <div className="h-4 w-16 animate-pulse rounded bg-[#21222D]" />
          </div>
        ))}
      </div>
    </main>
  );
}
