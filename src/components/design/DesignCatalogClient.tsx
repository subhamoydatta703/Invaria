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
import { DifficultyBadge } from "@/components/DifficultyBadge";

export interface DesignFundamentalRow {
  id: string;
  slug: string;
  code: string;
  name: string;
  description: string;
  coreTradeoff: string;
  symptoms: string[];
  completed: boolean;
  started: boolean;
}

export interface DesignLldModuleCard {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  problems: Array<{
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
  }>;
}

export interface DesignProjectRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  linkedPatternSlug: string | null;
  status: string;
}

export interface DesignHldRow {
  id: string;
  code: string;
  name: string;
  description: string;
  exerciseSlug: string;
  status: string;
  score: number | null;
}

const TRACK_TABS = [
  { id: "all", label: "All Tracks" },
  { id: "fundamentals", label: "Fundamentals (A1–A13)" },
  { id: "lld", label: "Low-Level Design (LLD)" },
  { id: "hld", label: "High-Level Design (HLD)" },
  { id: "projects", label: "Pattern Mini-Builds" },
] as const;

const QUICK_SYMPTOMS = [
  "high latency",
  "load balancing",
  "caching",
  "race condition",
  "slow query",
  "502",
  "sharding",
] as const;

export function DesignCatalogClient({
  fundamentals,
  lldFoundations = [],
  lldModules,
  hldCaseStudies,
  projects,
}: {
  fundamentals: DesignFundamentalRow[];
  lldFoundations?: DesignFundamentalRow[];
  lldModules: DesignLldModuleCard[];
  hldCaseStudies: DesignHldRow[];
  projects: DesignProjectRow[];
}) {
  const [query, setQuery] = useState("");
  const [track, setTrack] =
    useState<(typeof TRACK_TABS)[number]["id"]>("all");

  const q = query.trim().toLowerCase();

  const filteredFundamentals = useMemo(() => {
    if (track !== "all" && track !== "fundamentals") return [];
    if (!q) return fundamentals;
    return fundamentals.filter(
      (m) =>
        m.code.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.coreTradeoff.toLowerCase().includes(q) ||
        m.symptoms.some((s) => s.toLowerCase().includes(q))
    );
  }, [fundamentals, track, q]);

  const filteredLldFoundations = useMemo(() => {
    if (track !== "all" && track !== "lld") return [];
    if (!q) return lldFoundations;
    return lldFoundations.filter(
      (m) =>
        m.code.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.coreTradeoff.toLowerCase().includes(q)
    );
  }, [lldFoundations, track, q]);

  const filteredLld = useMemo(() => {
    if (track !== "all" && track !== "lld") return [];
    if (!q) return lldModules;
    return lldModules
      .map((mod) => {
        const modMatch =
          mod.name.toLowerCase().includes(q) ||
          mod.description.toLowerCase().includes(q);
        const probs = modMatch
          ? mod.problems
          : mod.problems.filter(
              (p) =>
                p.title.toLowerCase().includes(q) ||
                p.subPattern.toLowerCase().includes(q)
            );
        return { ...mod, problems: probs };
      })
      .filter((mod) => mod.problems.length > 0);
  }, [lldModules, track, q]);

  const filteredHld = useMemo(() => {
    if (track !== "all" && track !== "hld") return [];
    if (!q) return hldCaseStudies;
    return hldCaseStudies.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );
  }, [hldCaseStudies, track, q]);

  const filteredProjects = useMemo(() => {
    if (track !== "all" && track !== "projects") return [];
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.linkedPatternSlug ?? "").toLowerCase().includes(q)
    );
  }, [projects, track, q]);

  const completedFundamentals = fundamentals.filter((m) => m.completed).length;
  const totalMatches =
    filteredFundamentals.length +
    filteredLldFoundations.length +
    filteredLld.reduce((s, m) => s + m.problems.length, 0) +
    filteredHld.length +
    filteredProjects.length;

  return (
    <div className="space-y-6">
      {/* Structured 4-Step Learning Path */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            step: "STEP 01",
            id: "fundamentals" as const,
            title: "Fundamentals (A1–A13)",
            desc: "Learn networking, caching, DBs, sharding, queues & locking with videos, diagrams & code.",
          },
          {
            step: "STEP 02",
            id: "lld" as const,
            title: "Low-Level Design (LLD)",
            desc: "Implement real classes (LRU, Parking Lot, Rate Limiter, Splitwise) in Java, TS & Python.",
          },
          {
            step: "STEP 03",
            id: "hld" as const,
            title: "High-Level Design (HLD)",
            desc: "Study full architecture playbooks + videos, then draft 9-section designs for AI grading.",
          },
          {
            step: "STEP 04",
            id: "projects" as const,
            title: "Pattern Mini-Builds",
            desc: "Build runnable backend components verified by hidden tests to solidify real-world skills.",
          },
        ].map((item) => {
          const active = track === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTrack(active ? "all" : item.id)}
              className={`rounded-xl border p-3.5 text-left transition ${
                active
                  ? "border-emerald-500/40 bg-emerald-500/10"
                  : "border-[#2C2D3A] bg-[#21222D] hover:border-zinc-600"
              }`}
            >
              <span className="font-mono text-[10px] font-semibold text-emerald-400">
                {item.step}
              </span>
              <p className="mt-0.5 text-xs font-semibold text-zinc-100">
                {item.title}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                {item.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Bar — matches /patterns exactly */}
      <div className="space-y-3 rounded-2xl bg-[#21222D] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search by concept or production problem (e.g. "high latency", "load balancing", "race condition", "slow query", "LRU")...'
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
            Showing {totalMatches} items
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {/* Track Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] text-zinc-500">Track:</span>
            {TRACK_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTrack(t.id)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                  track === t.id
                    ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                    : "bg-zinc-950 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Quick Problem / Symptom Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] text-zinc-500">
              Troubleshooting:
            </span>
            {QUICK_SYMPTOMS.map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => setQuery(query === sym ? "" : sym)}
                className={`rounded-md px-2 py-0.5 text-[11px] transition ${
                  query.toLowerCase() === sym
                    ? "bg-zinc-800 text-zinc-100"
                    : "bg-zinc-950 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                }`}
              >
                {sym}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {totalMatches === 0 && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-10 text-center text-xs text-zinc-400">
          No System Design modules or problems match &ldquo;{query}&rdquo;.
        </div>
      )}

      {/* Section 1: Fundamentals Playbooks (A1–A12) — same card + row pattern as /patterns */}
      {filteredFundamentals.length > 0 && (
        <section className="rounded-2xl bg-[#21222D] p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-emerald-400">#01</span>
                <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-400 uppercase">
                  Fundamentals · Start Here
                </span>
                <span className="font-mono text-[11px] text-zinc-500">
                  {completedFundamentals}/{fundamentals.length} completed
                </span>
              </div>
              <h2 className="mt-1 text-lg font-semibold text-zinc-100">
                System Design Playbooks (Problem → Fix → Project Code)
              </h2>
              <p className="mt-1 max-w-2xl text-xs text-zinc-400">
                Each module shows real production problems (latency, 502s, slow
                queries, race conditions), how to diagnose &amp; fix them,
                copyable implementation patterns, diagrams, and free lectures.
              </p>
            </div>
          </div>

          <div className="mt-4 divide-y divide-zinc-800/70 rounded-lg border border-zinc-800/80 bg-zinc-950/60">
            {filteredFundamentals.map((mod) => (
              <Link
                key={mod.id}
                href={`/design/${mod.slug}`}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs transition hover:bg-zinc-900/80"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                  {mod.completed ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : mod.started ? (
                    <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-zinc-600" />
                  )}

                  <span className="w-7 font-mono text-[11px] text-zinc-500">
                    {mod.code}
                  </span>

                  <span className="font-medium text-zinc-200">{mod.name}</span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {mod.symptoms.slice(0, 2).map((s) => (
                      <span
                        key={s}
                        className="rounded bg-zinc-900 px-2 py-0.5 text-[10px] text-zinc-400 ring-1 ring-zinc-800"
                      >
                        Fixes: {s}
                      </span>
                    ))}
                  </div>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-zinc-400">
                  Open Playbook
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Section 2A: LLD Foundations (OOP, SOLID, Design Patterns & Concurrency) */}
      {filteredLldFoundations.length > 0 && (
        <section className="rounded-2xl bg-[#21222D] p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-emerald-400">#02</span>
                <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-400 uppercase">
                  Low-Level Design · OOP, SOLID, Patterns &amp; Concurrency
                </span>
              </div>
              <h2 className="mt-1 text-lg font-semibold text-zinc-100">
                LLD Foundations &amp; Design Patterns (B1–B5, B7)
              </h2>
              <p className="mt-1 max-w-2xl text-xs text-zinc-400">
                Learn OOP composition, SOLID principles, Creational / Structural
                / Behavioral design patterns, and thread-safe concurrency with
                videos, UML diagrams, and code before tackling machine coding.
              </p>
            </div>
          </div>

          <div className="mt-4 divide-y divide-zinc-800/70 rounded-lg border border-zinc-800/80 bg-zinc-950/60">
            {filteredLldFoundations.map((mod) => (
              <Link
                key={mod.id}
                href={`/design/${mod.slug}`}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs transition hover:bg-zinc-900/80"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                  {mod.completed ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : mod.started ? (
                    <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-zinc-600" />
                  )}
                  <span className="w-7 font-mono text-[11px] text-zinc-500">
                    {mod.code}
                  </span>
                  <span className="font-medium text-zinc-200">{mod.name}</span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-zinc-400">
                  Study Playbook
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Section 2: Low-Level Design (LLD) — exact same layout as /patterns */}
      {filteredLld.map((mod, idx) => {
        const soloCount = mod.problems.filter(
          (p) => p.status === "solved_solo"
        ).length;
        return (
          <section key={mod.id} className="rounded-2xl bg-[#21222D] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-emerald-400">
                    #{String(idx + 2).padStart(2, "0")}
                  </span>
                  <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-400 uppercase">
                    {mod.category}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-500">
                    {soloCount}/{mod.problems.length} solo
                  </span>
                </div>
                <Link
                  href={`/patterns/${mod.slug}`}
                  className="mt-1 block text-lg font-semibold text-zinc-100 hover:text-emerald-400"
                >
                  {mod.name}
                </Link>
                <p className="mt-1 max-w-2xl text-xs text-zinc-400">
                  {mod.description}
                </p>
              </div>

              <Link
                href={`/patterns/${mod.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/80 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
              >
                Open Blueprint
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 divide-y divide-zinc-800/70 rounded-lg border border-zinc-800/80 bg-zinc-950/60">
              {mod.problems.map((prob) => (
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

      {/* Section 3: High-Level Design Case Studies (HLD + Gated AI Interviewer) */}
      {filteredHld.length > 0 && (
        <section className="rounded-2xl bg-[#21222D] p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-emerald-400">#04</span>
                <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-400 uppercase">
                  High-Level Design · 45m Interview Simulator
                </span>
              </div>
              <h2 className="mt-1 text-lg font-semibold text-zinc-100">
                HLD Case Studies &amp; AI Interviewer
              </h2>
              <p className="mt-1 max-w-2xl text-xs text-zinc-400">
                Each case study includes verified video lectures, prerequisite
                A1–A12 links, scale math, API/DB schema, production code, and a
                45-minute 9-section Design Workspace with Staff-Engineer AI
                rubric grading.
              </p>
            </div>
          </div>

          <div className="mt-4 divide-y divide-zinc-800/70 rounded-lg border border-zinc-800/80 bg-zinc-950/60">
            {filteredHld.map((cs) => {
              const reviewed =
                cs.status === "reviewed_solo" ||
                cs.status === "reviewed_assisted";
              const submitted = cs.status === "submitted";
              return (
                <Link
                  key={cs.id}
                  href={`/design/practice/${cs.exerciseSlug}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs transition hover:bg-zinc-900/80"
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                    {reviewed ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : submitted ? (
                      <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-zinc-600" />
                    )}
                    <span className="w-7 font-mono text-[11px] text-zinc-500">
                      {cs.code}
                    </span>
                    <span className="font-medium text-zinc-200">{cs.name}</span>
                    {cs.score !== null && (
                      <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                        {Math.round(cs.score)}/100
                      </span>
                    )}
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-zinc-400">
                    Study Playbook &amp; Design
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Section 4: Pattern Mini-Builds */}
      {filteredProjects.length > 0 && (
        <section className="rounded-2xl bg-[#21222D] p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-emerald-400">#05</span>
                <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-400 uppercase">
                  Projects · Runnable Mini-Builds
                </span>
              </div>
              <h2 className="mt-1 text-lg font-semibold text-zinc-100">
                Build Real Backend Components
              </h2>
              <p className="mt-1 max-w-2xl text-xs text-zinc-400">
                Apply DSA &amp; System Design concepts directly in code,
                verified by hidden tests in Java, TypeScript, and Python.
              </p>
            </div>

            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/80 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
            >
              All Projects
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 divide-y divide-zinc-800/70 rounded-lg border border-zinc-800/80 bg-zinc-950/60">
            {filteredProjects.map((proj, idx) => {
              const solved =
                proj.status === "solved_solo" ||
                proj.status === "solved_with_hints" ||
                proj.status === "solved_with_ai";
              return (
                <Link
                  key={proj.id}
                  href={`/projects/${proj.slug}`}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs transition hover:bg-zinc-900/80"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    {solved ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-zinc-600" />
                    )}
                    <span className="w-6 font-mono text-[11px] text-zinc-500">
                      {String(idx + 1).padStart(2, "0")}.
                    </span>
                    <span className="font-medium text-zinc-200">
                      {proj.title}
                    </span>
                    {proj.linkedPatternSlug && (
                      <span className="rounded bg-zinc-900 px-2 py-0.5 text-[10px] text-zinc-400 ring-1 ring-zinc-800">
                        {proj.linkedPatternSlug}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                    Open Spec
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
