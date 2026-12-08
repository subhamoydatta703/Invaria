export function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const cls =
    difficulty === "Basic"
      ? "border-sky-500/25 bg-sky-500/10 text-sky-300"
      : difficulty === "Easy"
        ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
        : difficulty === "Medium"
          ? "border-amber-500/25 bg-amber-500/10 text-amber-400"
          : "border-rose-500/25 bg-rose-500/10 text-rose-400";

  return (
    <span
      className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium ${cls}`}
    >
      {difficulty}
    </span>
  );
}
