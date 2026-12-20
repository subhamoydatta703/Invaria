export default function ProjectDetailLoading() {
  return (
    <main className="mx-auto max-w-3xl space-y-8 px-5 py-8 sm:px-8">
      <div className="space-y-3">
        <div className="h-3.5 w-24 animate-pulse rounded bg-[#21222D]" />
        <div className="h-8 w-64 animate-pulse rounded-lg bg-[#21222D]" />
        <div className="h-4 w-full max-w-lg animate-pulse rounded bg-[#21222D]" />
      </div>
      <div className="space-y-2.5 border-t border-[#2C2D3A] pt-6">
        <div className="h-4 w-full animate-pulse rounded bg-[#21222D]" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-[#21222D]" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-[#21222D]" />
      </div>
    </main>
  );
}
