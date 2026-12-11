export interface LevelBarItem {
  label: string;
  solved: number;
  total: number;
}

export function PatternLevelBars({ items }: { items: LevelBarItem[] }) {
  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-[#2C2D3A]/80 bg-[#21222D] p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-white">Pattern Levels</h2>
          <p className="mt-0.5 text-[11px] text-[#87888C]">
            Solo mastery across core groups
          </p>
        </div>
      </div>

      <div className="my-5 flex h-36 items-end justify-between gap-2.5 px-1">
        {items.map((item) => {
          const pct =
            item.total > 0
              ? Math.max(10, Math.round((item.solved / item.total) * 100))
              : 10;
          return (
            <div
              key={item.label}
              className="group flex min-w-0 flex-1 flex-col items-center gap-2"
              title={`${item.label}: ${item.solved}/${item.total} solo`}
            >
              <span className="font-mono text-[10px] text-[#87888C] tabular-nums">
                {item.solved}/{item.total}
              </span>
              <div
                className="relative flex h-24 w-3.5 items-end overflow-hidden rounded-full"
                style={{ backgroundColor: "var(--track-bg)" }}
              >
                <div
                  className="w-full rounded-full transition-all duration-300 group-hover:brightness-110"
                  style={{
                    height: `${pct}%`,
                    backgroundColor: "var(--accent-mint)",
                  }}
                />
              </div>
              <span className="w-full truncate text-center text-[10px] font-medium text-[#87888C]">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-around border-t border-[#2C2D3A] pt-3 text-xs">
        <div className="flex items-center gap-2 text-[#87888C]">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: "var(--accent-mint)" }}
          />
          <span>Mastered</span>
        </div>
        <div className="h-4 w-px bg-[#2C2D3A]" />
        <div className="flex items-center gap-2 text-[#87888C]">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: "var(--track-bg)" }}
          />
          <span>Remaining</span>
        </div>
      </div>
    </div>
  );
}

export function SoloMasteryGauge({
  soloRate,
  totalSolved,
  totalProblems,
}: {
  soloRate: number;
  totalSolved: number;
  totalProblems: number;
}) {
  const clamped = Math.max(0, Math.min(100, soloRate));
  const halfCirc = Math.PI * 70;
  const dashOffset = halfCirc * (1 - clamped / 100);
  const angleDeg = -90 + (clamped / 100) * 180;

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-[#2C2D3A]/80 bg-[#21222D] p-5">
      <div>
        <h2 className="text-sm font-semibold text-white">Solo Mastery</h2>
        <p className="mt-0.5 text-xs text-[#87888C]">Independent solve ratio</p>
        <p className="mt-3 text-2xl font-bold text-[#A9DFD8] tabular-nums">
          {totalSolved}
          <span className="text-sm font-normal text-[#87888C]">
            {" "}
            / {totalProblems} solved
          </span>
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[#87888C]">
          {totalSolved === 0
            ? "Solve your first problem solo to calibrate your gauge."
            : `${clamped}% of solved problems were completed without hints or AI.`}
        </p>
      </div>

      <div className="mt-4 flex flex-col items-center">
        <svg viewBox="0 0 180 112" className="w-52 overflow-visible">
          <path
            d="M 20 88 A 70 70 0 0 1 160 88"
            fill="none"
            style={{ stroke: "var(--track-bg)" }}
            strokeWidth="18"
            strokeLinecap="butt"
          />
          <path
            d="M 20 88 A 70 70 0 0 1 160 88"
            fill="none"
            style={{ stroke: "var(--accent-mint)" }}
            strokeWidth="18"
            strokeDasharray={halfCirc}
            strokeDashoffset={dashOffset}
            strokeLinecap="butt"
          />
          <g transform={`translate(90, 88) rotate(${angleDeg})`}>
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="-64"
              style={{ stroke: "var(--accent-mint)" }}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle
              cx="0"
              cy="0"
              r="4.5"
              style={{ fill: "var(--accent-mint)" }}
            />
          </g>
          <text
            x="90"
            y="108"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="20"
            fontWeight="700"
          >
            {clamped}%
          </text>
        </svg>
      </div>
    </div>
  );
}

export function ActivityWaveChart({
  soloSeries,
  assistedSeries,
  totalSolo,
  totalAssisted,
}: {
  soloSeries: number[];
  assistedSeries: number[];
  totalSolo: number;
  totalAssisted: number;
}) {
  const maxVal = Math.max(1, ...soloSeries, ...assistedSeries);

  const buildPath = (values: number[]) => {
    const w = 260;
    const h = 92;
    const step = values.length > 1 ? w / (values.length - 1) : w;
    const pts = values.map((v, i) => ({
      x: i * step,
      y: h - 10 - (v / maxVal) * (h - 22),
    }));
    const line = pts
      .map(
        (p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`
      )
      .join(" ");
    const area = `${line} L ${w} ${h} L 0 ${h} Z`;
    return { pts, line, area };
  };

  const solo = buildPath(soloSeries);
  const assisted = buildPath(assistedSeries);

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-[#2C2D3A]/80 bg-[#21222D] p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-white">7-Day Momentum</h2>
          <p className="mt-0.5 text-[11px] text-[#87888C]">
            Daily solo vs assisted solves
          </p>
        </div>
      </div>

      <div className="my-3">
        <svg viewBox="0 0 260 98" className="h-28 w-full overflow-visible">
          <defs>
            <linearGradient id="mintArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: "var(--accent-mint)" }} stopOpacity="0.4" />
              <stop offset="100%" style={{ stopColor: "var(--accent-mint)" }} stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="lavArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: "var(--accent-lavender)" }} stopOpacity="0.38" />
              <stop offset="100%" style={{ stopColor: "var(--accent-lavender)" }} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          <line
            x1="0"
            y1="92"
            x2="260"
            y2="92"
            style={{ stroke: "var(--border-subtle)" }}
            strokeWidth="1"
          />

          <path d={solo.area} fill="url(#mintArea)" />
          <path d={solo.line} fill="none" style={{ stroke: "var(--accent-mint)" }} strokeWidth="2" />
          {solo.pts.map((p, i) => (
            <circle key={`s-${i}`} cx={p.x} cy={p.y} r="2.8" style={{ fill: "var(--accent-mint)" }} />
          ))}

          <path d={assisted.area} fill="url(#lavArea)" />
          <path
            d={assisted.line}
            fill="none"
            style={{ stroke: "var(--accent-lavender)" }}
            strokeWidth="2"
          />
          {assisted.pts.map((p, i) => (
            <circle key={`a-${i}`} cx={p.x} cy={p.y} r="2.8" style={{ fill: "var(--accent-lavender)" }} />
          ))}
        </svg>
        <div className="mt-1 flex justify-between text-[10px] text-[#87888C]">
          <span>6d ago</span>
          <span>3d ago</span>
          <span>Today</span>
        </div>
      </div>

      <div className="grid grid-cols-2 border-t border-[#2C2D3A] pt-3 text-center">
        <div className="border-r border-[#2C2D3A]">
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#87888C]">
            <span className="h-2 w-2 rounded-full bg-[#A9DFD8]" />
            Solo Solved
          </div>
          <p className="mt-1 text-sm font-bold text-white tabular-nums">
            {totalSolo}
          </p>
        </div>
        <div>
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#87888C]">
            <span className="h-2 w-2 rounded-full bg-[#F2C8ED]" />
            Assisted
          </div>
          <p className="mt-1 text-sm font-bold text-white tabular-nums">
            {totalAssisted}
          </p>
        </div>
      </div>
    </div>
  );
}
