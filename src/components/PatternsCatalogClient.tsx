"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { DifficultyBadge } from "./DifficultyBadge";

export interface CatalogProblemItem {
  id: string;
  slug: string;
  title: string;
  difficulty: string;
  subPattern: string;
  leetcodeNumber: number | null;
  timeComplexity: string;
  spaceComplexity: string;
  orderInPattern: number;
  status: string;
}

export interface CatalogPatternItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  problems: CatalogProblemItem[];
}

const LEVELS = ["All", "Basic", "Easy", "Medium", "Hard"] as const;
const STATUS_FILTERS = [
  { id: "all", label: "All" },
  { id: "todo", label: "Todo" },
  { id: "solo", label: "Solved Solo" },
  { id: "assisted", label: "Assisted" },
] as const;

export function PatternsCatalogClient({
  patterns,
  initialQuery = "",
}: {
  patterns: CatalogPatternItem[];
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("All");
  const [statusFilter, setStatusFilter] =
    useState<(typeof STATUS_FILTERS)[number]["id"]>("all");

  const { filteredPatterns, totalMatches } = useMemo(() => {
    const q = query.trim().toLowerCase();
    let count = 0;

    const list = patterns
      .map((pat) => {
        const patternMatches =
          q.length > 0 &&
          (pat.name.toLowerCase().includes(q) ||
            pat.category.toLowerCase().includes(q));

        const matchedProblems = pat.problems.filter((prob) => {
          if (level !== "All" && prob.difficulty !== level) return false;
          if (statusFilter === "solo" && prob.status !== "solved_solo") {
            return false;
          }
          if (
            statusFilter === "assisted" &&
            prob.status !== "solved_with_hints" &&
            prob.status !== "solved_with_ai"
          ) {
            return false;
          }
          if (
            statusFilter === "todo" &&
            (prob.status === "solved_solo" ||
              prob.status === "solved_with_hints" ||
              prob.status === "solved_with_ai")
          ) {
            return false;
          }

          if (!q || patternMatches) return true;
          return (
            prob.title.toLowerCase().includes(q) ||
            prob.subPattern.toLowerCase().includes(q) ||
            (prob.leetcodeNumber !== null &&
              String(prob.leetcodeNumber).includes(q))
          );
        });

        count += matchedProblems.length;
        return { ...pat, problems: matchedProblems };
      })
      .filter((pat) => pat.problems.length > 0);

    return { filteredPatterns: list, totalMatches: count };
  }, [patterns, query, level, statusFilter]);

  const totalAll = useMemo(
    () => patterns.reduce((sum, p) => sum + p.problems.length, 0),
    [patterns]
  );

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="space-y-3 rounded-2xl bg-[#21222D] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by problem name, LeetCode #, pattern, or variety (e.g. Prefix Sum, Fixed-Size Window, 560)..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 py-2 pr-8 pl-9 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-emerald-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <span className="shrink-0 font-mono text-[11px] text-zinc-400">
            Showing {totalMatches} / {totalAll} problems
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {/* Level pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] text-zinc-500">Level:</span>
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevel(lvl)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                  level === lvl
                    ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                    : "bg-zinc-950 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          {/* Status pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] text-zinc-500">Status:</span>
            {STATUS_FILTERS.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                  statusFilter === st.id
                    ? "bg-zinc-800 text-zinc-100"
                    : "bg-zinc-950 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Pattern Sections */}
      {filteredPatterns.length === 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-10 text-center text-xs text-zinc-400">
          No problems match your current search or filters.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPatterns.map((pat, idx) => {
            const soloCount = pat.problems.filter(
              (p) => p.status === "solved_solo"
            ).length;

            return (
              <section
                key={pat.id}
                className="rounded-2xl bg-[#21222D] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-emerald-400">
                        #{String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-400 uppercase">
                        {pat.category}
                      </span>
                      <span className="font-mono text-[11px] text-zinc-500">
                        {soloCount}/{pat.problems.length} solo
                      </span>
                    </div>
                    <Link
                      href={`/patterns/${pat.slug}`}
                      className="mt-1 block text-lg font-semibold text-zinc-100 hover:text-emerald-400"
                    >
                      {pat.name}
                    </Link>
                    <p className="mt-1 max-w-2xl text-xs text-zinc-400">
                      {pat.description}
                    </p>
                  </div>

                  <Link
                    href={`/patterns/${pat.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/80 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
                  >
                    Open Blueprint
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="mt-4 divide-y divide-zinc-800/70 rounded-lg border border-zinc-800/80 bg-zinc-950/60">
                  {pat.problems.map((prob) => (
                    <Link
                      key={prob.id}
                      href={`/problems/${prob.slug}`}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs transition hover:bg-zinc-900/80"
                    >
                      <div className="flex flex-wrap items-center gap-2.5">
                        {prob.status === "solved_solo" ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        ) : prob.status === "solved_with_hints" ||
                          prob.status === "solved_with_ai" ? (
                          <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0 text-zinc-600" />
                        )}

                        <span className="w-6 font-mono text-[11px] text-zinc-500">
                          {String(prob.orderInPattern).padStart(2, "0")}.
                        </span>

                        {prob.leetcodeNumber && (
                          <span className="font-mono text-[11px] text-zinc-500">
                            LC {prob.leetcodeNumber}
                          </span>
                        )}

                        <span className="font-medium text-zinc-200">
                          {prob.title}
                        </span>

                        <span className="rounded bg-zinc-900 px-2 py-0.5 text-[10px] text-zinc-400 ring-1 ring-zinc-800">
                          {prob.subPattern}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="hidden font-mono text-[11px] text-zinc-500 md:inline">
                          {prob.timeComplexity} · {prob.spaceComplexity}
                        </span>
                        <DifficultyBadge difficulty={prob.difficulty} />
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
