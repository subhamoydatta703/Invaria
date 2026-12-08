export function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const cls =
    difficulty === "Basic"
      ? "border-[#20AEF3]/35 bg-[#20AEF3]/15 text-[#20AEF3]"
      : difficulty === "Easy"
        ? "border-[#A9DFD8]/40 bg-[#A9DFD8]/15 text-[#A9DFD8]"
        : difficulty === "Medium"
          ? "border-[#FEB95A]/40 bg-[#FEB95A]/15 text-[#FEB95A]"
          : "border-rose-500/35 bg-rose-500/15 text-rose-400";

  return (
    <span
      className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${cls}`}
    >
      {difficulty}
    </span>
  );
}
