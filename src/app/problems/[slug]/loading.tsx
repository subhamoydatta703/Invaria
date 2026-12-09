export default function ProblemWorkspaceLoading() {
  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col overflow-hidden bg-[#171821]">
      <div className="flex items-center justify-between gap-3 border-b border-[#2C2D3A] bg-[#21222D]/60 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <div className="h-6 w-28 animate-pulse rounded-md bg-[#2B2B36]" />
          <div className="h-5 w-48 animate-pulse rounded bg-[#2B2B36]" />
          <div className="h-5 w-14 animate-pulse rounded bg-[#2B2B36]" />
        </div>
        <div className="h-7 w-44 animate-pulse rounded-lg bg-[#2B2B36]" />
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
        <div className="space-y-4 border-b border-[#2C2D3A] p-4 lg:col-span-5 lg:border-r lg:border-b-0">
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-7 w-20 animate-pulse rounded-md bg-[#21222D]"
              />
            ))}
          </div>
          <div className="space-y-2.5 pt-2">
            <div className="h-4 w-full animate-pulse rounded bg-[#21222D]" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-[#21222D]" />
            <div className="h-4 w-4/6 animate-pulse rounded bg-[#21222D]" />
          </div>
          <div className="h-28 animate-pulse rounded-xl bg-[#21222D]" />
          <div className="h-28 animate-pulse rounded-xl bg-[#21222D]" />
        </div>

        <div className="flex flex-col lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#2C2D3A] px-3 py-2">
            <div className="flex gap-1.5">
              <div className="h-7 w-14 animate-pulse rounded-md bg-[#21222D]" />
              <div className="h-7 w-20 animate-pulse rounded-md bg-[#21222D]" />
              <div className="h-7 w-16 animate-pulse rounded-md bg-[#21222D]" />
            </div>
            <div className="flex gap-2">
              <div className="h-7 w-20 animate-pulse rounded-md bg-[#21222D]" />
              <div className="h-7 w-20 animate-pulse rounded-md bg-[#21222D]" />
            </div>
          </div>
          <div className="flex-1 animate-pulse bg-[#171821] p-4">
            <div className="h-full rounded-xl bg-[#21222D]/50" />
          </div>
          <div className="h-[235px] shrink-0 border-t border-[#2C2D3A] bg-[#21222D]/40 p-4">
            <div className="h-full animate-pulse rounded-xl bg-[#21222D]" />
          </div>
        </div>
      </div>
    </div>
  );
}
