"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  ExternalLink,
  Search,
  Sparkles,
} from "lucide-react";
import { DifficultyBadge } from "./DifficultyBadge";

export interface PatternLadderProblem {
  id: string;
  slug: string;
  title: string;
  difficulty: string;
  subPattern: string;
  leetcodeNumber: number | null;
  leetcodeUrl: string | null;
  timeComplexity: string;
  spaceComplexity: string;
  orderInPattern: number;
  status: string;
}

const LEVELS = ["All", "Basic", "Easy", "Medium", "Hard"] as const;

export function PatternLadderClient({
  problems,
}: {
  problems: PatternLadderProblem[];
}) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("All");

  // Silently wake up the remote Render Docker runner while the user browses the pattern
  useEffect(() => {
    fetch("/api/runner/warmup", { method: "POST" }).catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return problems.filter((p) => {
      if (level !== "All" && p.difficulty !== level) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.subPattern.toLowerCase().includes(q) ||
        (p.leetcodeNumber !== null && String(p.leetcodeNumber).includes(q))
      );
    });
  }, [problems, query, level]);

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-zinc-200">
          Progressive Mastery Ladder ({filtered.length} / {problems.length})
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter problems or variety..."
              className="w-48 rounded-lg border border-zinc-800 bg-zinc-950 py-1 pr-2.5 pl-8 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-1">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevel(lvl)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                  level === lvl
                    ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                    : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        {filtered.map((prob) => (
          <div
            key={prob.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#21222D] p-4 transition hover:ring-1 hover:ring-[#A9DFD8]/30"
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5">
                {prob.status === "solved_solo" ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : prob.status === "solved_with_hints" ||
                  prob.status === "solved_with_ai" ? (
                  <Sparkles className="h-4 w-4 text-amber-400" />
                ) : (
                  <Circle className="h-4 w-4 text-zinc-600" />
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-zinc-500">
                    #{String(prob.orderInPattern).padStart(2, "0")}
                  </span>
                  <Link
                    href={`/problems/${prob.slug}`}
                    className="text-sm font-semibold text-zinc-100 hover:text-emerald-400"
                  >
                    {prob.title}
                  </Link>
                  {prob.leetcodeNumber && (
                    <span className="font-mono text-[11px] text-zinc-500">
                      LC #{prob.leetcodeNumber}
                    </span>
                  )}
                  <DifficultyBadge difficulty={prob.difficulty} />
                  <span className="rounded bg-zinc-950 px-2 py-0.5 text-[10px] text-zinc-400 ring-1 ring-zinc-800">
                    {prob.subPattern}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  Target: {prob.timeComplexity} time · {prob.spaceComplexity}{" "}
                  space
                  {prob.status !== "not_started" && (
                    <span className="ml-2 text-zinc-500">
                      · Status: {prob.status.replaceAll("_", " ")}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {prob.leetcodeUrl && (
                <a
                  href={prob.leetcodeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-800 px-2.5 py-1.5 text-xs text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
                >
                  LeetCode
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <Link
                href={`/problems/${prob.slug}`}
                className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400"
              >
                Open Workspace
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
