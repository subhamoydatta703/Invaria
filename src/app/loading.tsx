export default function DashboardLoading() {
  return (
    <main className="mx-auto max-w-[1400px] space-y-5 p-4 sm:p-6">
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl bg-[#21222D] p-5 lg:col-span-8">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-4 w-36 animate-pulse rounded bg-[#2B2B36]" />
              <div className="h-3 w-52 animate-pulse rounded bg-[#2B2B36]" />
            </div>
            <div className="h-8 w-28 animate-pulse rounded-xl bg-[#2B2B36]" />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-xl bg-[#171821] p-4"
              />
            ))}
          </div>
        </div>
        <div className="h-56 animate-pulse rounded-2xl bg-[#21222D] p-5 lg:col-span-4" />
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="h-72 animate-pulse rounded-2xl bg-[#21222D] p-5 lg:col-span-8" />
        <div className="h-72 animate-pulse rounded-2xl bg-[#21222D] p-5 lg:col-span-4" />
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="h-56 animate-pulse rounded-2xl bg-[#21222D] p-5 lg:col-span-4" />
        <div className="h-56 animate-pulse rounded-2xl bg-[#21222D] p-5 lg:col-span-8" />
      </section>
    </main>
  );
}
