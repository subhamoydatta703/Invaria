export default function SettingsLoading() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div className="space-y-2">
        <div className="h-7 w-40 animate-pulse rounded-lg bg-[#21222D]" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-[#21222D]" />
      </div>
      <div className="h-52 animate-pulse rounded-2xl bg-[#21222D] p-6" />
      <div className="h-36 animate-pulse rounded-2xl bg-[#21222D] p-6" />
    </main>
  );
}
