export default function DesignModuleLoading() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="space-y-2.5">
        <div className="h-4 w-36 animate-pulse rounded bg-[#21222D]" />
        <div className="h-8 w-72 animate-pulse rounded-lg bg-[#21222D]" />
        <div className="h-4 w-full max-w-xl animate-pulse rounded bg-[#21222D]" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-28 animate-pulse rounded-xl bg-[#21222D]" />
        <div className="h-28 animate-pulse rounded-xl bg-[#21222D]" />
      </div>
      <div className="h-80 animate-pulse rounded-2xl bg-[#21222D]" />
    </main>
  );
}
