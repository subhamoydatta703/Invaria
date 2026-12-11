"use client";

import { useMemo, useState } from "react";

export interface HeatmapActivityRow {
  date: string;
  problemsAttempted: number;
  problemsSolvedSolo: number;
  problemsSolvedAssisted: number;
  studySeconds: number;
  submissionsCount: number;
}

interface ActivityHeatmapProps {
  activities: HeatmapActivityRow[];
}

interface DayCell {
  date: string;
  score: number;
  level: 0 | 1 | 2 | 3 | 4;
  data?: HeatmapActivityRow;
  isFuture: boolean;
}

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getLevel(score: number): 0 | 1 | 2 | 3 | 4 {
  if (score <= 0) return 0;
  if (score <= 2) return 1;
  if (score <= 5) return 2;
  if (score <= 9) return 3;
  return 4;
}

const LEVEL_STYLES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "var(--heat-0)",
  1: "var(--heat-1)",
  2: "var(--heat-2)",
  3: "var(--heat-3)",
  4: "var(--heat-4)",
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function ActivityHeatmap({ activities }: ActivityHeatmapProps) {
  const [hovered, setHovered] = useState<DayCell | null>(null);

  const { weeks, monthLabels, activeDaysCount, totalSubmissions } = useMemo(() => {
    const byDate = new Map(activities.map((a) => [a.date, a]));
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Go back 52 weeks to the Sunday of that week
    const start = new Date(today);
    start.setDate(start.getDate() - 364);
    start.setDate(start.getDate() - start.getDay());

    const weekColumns: DayCell[][] = [];
    const labels: Array<{ weekIdx: number; label: string }> = [];
    let lastMonth = -1;
    let activeCount = 0;
    let subTotal = 0;

    const cursor = new Date(start);
    let weekIdx = 0;

    while (cursor <= today || cursor.getDay() !== 0) {
      const col: DayCell[] = [];
      for (let d = 0; d < 7; d++) {
        const key = toDateKey(cursor);
        const isFuture = cursor > today;
        const row = byDate.get(key);
        const score = row
          ? row.problemsSolvedSolo * 3 +
            row.problemsSolvedAssisted * 2 +
            row.submissionsCount +
            Math.floor(row.studySeconds / 900)
          : 0;

        if (!isFuture && score > 0) activeCount++;
        if (row) subTotal += row.submissionsCount;

        if (d === 0 && !isFuture) {
          const m = cursor.getMonth();
          if (m !== lastMonth) {
            labels.push({ weekIdx, label: MONTHS[m] });
            lastMonth = m;
          }
        }

        col.push({
          date: key,
          score,
          level: isFuture ? 0 : getLevel(score),
          data: row,
          isFuture,
        });

        cursor.setDate(cursor.getDate() + 1);
      }
      weekColumns.push(col);
      weekIdx++;
      if (weekColumns.length > 54) break;
    }

    return {
      weeks: weekColumns,
      monthLabels: labels,
      activeDaysCount: activeCount,
      totalSubmissions: subTotal,
    };
  }, [activities]);

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-[#2C2D3A]/80 bg-[#21222D] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Consistency Heatmap
          </h2>
          <p className="text-xs text-[#87888C]">
            {activeDaysCount} active {activeDaysCount === 1 ? "day" : "days"} ·{" "}
            {totalSubmissions} total{" "}
            {totalSubmissions === 1 ? "submission" : "submissions"} in the last
            year
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-[#87888C]">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              style={{ backgroundColor: LEVEL_STYLES[lvl] }}
              className="h-3 w-3 rounded-[3px] border border-[#2C2D3A]/60"
            />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="inline-block min-w-full">
          {/* Month header row */}
          <div className="mb-1.5 flex pl-8 text-[10px] text-zinc-500">
            {weeks.map((_, idx) => {
              const found = monthLabels.find((m) => m.weekIdx === idx);
              return (
                <div key={idx} className="w-[15px] shrink-0">
                  {found ? found.label : ""}
                </div>
              );
            })}
          </div>

          <div className="flex gap-1.5">
            {/* Weekday labels */}
            <div className="flex flex-col justify-between py-0.5 pr-1 text-[10px] text-zinc-500">
              <span>Sun</span>
              <span>Tue</span>
              <span>Thu</span>
              <span>Sat</span>
            </div>

            {/* Grid */}
            <div className="flex gap-[3px]">
              {weeks.map((col, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-[3px]">
                  {col.map((cell) => (
                    <button
                      key={cell.date}
                      type="button"
                      disabled={cell.isFuture}
                      onMouseEnter={() => !cell.isFuture && setHovered(cell)}
                      onMouseLeave={() => setHovered(null)}
                      aria-label={cell.date}
                      style={
                        cell.isFuture
                          ? undefined
                          : { backgroundColor: LEVEL_STYLES[cell.level] }
                      }
                      className={`h-3 w-3 rounded-[3px] border transition ${
                        cell.isFuture
                          ? "border-transparent bg-transparent"
                          : "border-[#2C2D3A]/40 hover:ring-1 hover:ring-[#A9DFD8]"
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Hover details bar */}
      <div className="mt-2 flex min-h-6 items-center justify-between border-t border-zinc-800/80 pt-2.5 text-xs text-zinc-400">
        {hovered ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-mono font-medium text-zinc-200">
              {hovered.date}
            </span>
            {hovered.data ? (
              <>
                <span className="text-emerald-400">
                  {hovered.data.problemsSolvedSolo} solo
                </span>
                <span className="text-amber-400">
                  {hovered.data.problemsSolvedAssisted} assisted
                </span>
                <span>{hovered.data.submissionsCount} submissions</span>
                <span>
                  {Math.round(hovered.data.studySeconds / 60)} min deep focus
                </span>
              </>
            ) : (
              <span className="text-zinc-500">No recorded activity</span>
            )}
          </div>
        ) : (
          <span className="text-zinc-500">
            Hover over any square to inspect daily solo solves, assisted solves,
            and study minutes.
          </span>
        )}
      </div>
    </div>
  );
}
