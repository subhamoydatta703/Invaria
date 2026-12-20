export default function SystemDesignLoading() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="space-y-2">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-[#21222D]" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-[#21222D]" />
      </div>
      <div className="h-28 animate-pulse rounded-2xl bg-[#21222D]" />
      <div className="h-72 animate-pulse rounded-2xl bg-[#21222D]" />
      <div className="h-64 animate-pulse rounded-2xl bg-[#21222D]" />
    </main>
  );
}
