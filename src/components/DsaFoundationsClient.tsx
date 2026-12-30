"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  GraduationCap,
} from "lucide-react";
import { RichMarkdown } from "@/components/design/RichMarkdown";
import { PatternTemplateTabs } from "@/components/PatternTemplateTabs";
import type { FoundationModule } from "@/lib/dsa-foundations";

const STORAGE_KEY = "invaria:dsa-foundations-completed";

export function DsaFoundationsClient({
  modules,
  initialCode,
}: {
  modules: FoundationModule[];
  initialCode?: string;
}) {
  const initialIdx = useMemo(() => {
    if (!initialCode) return 0;
    const found = modules.findIndex(
      (m) =>
        m.code.toLowerCase() === initialCode.toLowerCase() ||
        m.id.toLowerCase() === initialCode.toLowerCase()
    );
    return found >= 0 ? found : 0;
  }, [modules, initialCode]);

  const [activeIdx, setActiveIdx] = useState(initialIdx);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setCompletedIds(parsed.filter((v): v is string => typeof v === "string"));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persistCompleted = (next: string[]) => {
    setCompletedIds(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const active = modules[activeIdx] ?? modules[0];
  const isCompleted = completedIds.includes(active.id);
  const completedCount = modules.filter((m) =>
    completedIds.includes(m.id)
  ).length;
  const pct = Math.round((completedCount / modules.length) * 100);

  const toggleCompleted = (id: string) => {
    if (completedIds.includes(id)) {
      persistCompleted(completedIds.filter((x) => x !== id));
    } else {
      persistCompleted([...completedIds, id]);
    }
  };

  const handleCompleteAndNext = () => {
    if (!completedIds.includes(active.id)) {
      persistCompleted([...completedIds, active.id]);
    }
    if (activeIdx + 1 < modules.length) {
      setActiveIdx(activeIdx + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="space-y-3">
        <Link
          href="/patterns"
          className="inline-flex items-center gap-1.5 text-xs text-[#87888C] transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to DSA Pattern Curriculum
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#A9DFD8]/30 bg-[#A9DFD8]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#A9DFD8]">
              <GraduationCap className="h-3.5 w-3.5" />
              Step 0 · Start From Zero
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
              DSA Foundations (F1–F6)
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-[#87888C]">
              Never solved a DSA problem before? Spend 20–25 minutes walking
              through these 6 bite-sized primers — Big-O, Collections, Arrays &amp;
              Strings, Recursion, Linked Lists &amp; Trees, and Graphs &amp;
              Heaps — then jump straight into Pattern #1.
            </p>
          </div>

          <div className="w-full rounded-xl border border-[#2C2D3A] bg-[#171821] p-3.5 sm:w-52">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#87888C]">Progress</span>
              <span className="font-mono font-semibold text-[#A9DFD8] tabular-nums">
                {completedCount}/{modules.length} ({pct}%)
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#2B2B36]">
              <div
                className="h-full rounded-full bg-[#A9DFD8] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            <Link
              href="/patterns/two-pointers"
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#A9DFD8]/15 px-3 py-1.5 text-[11px] font-semibold text-[#A9DFD8] transition hover:bg-[#A9DFD8]/25"
            >
              Skip to Pattern #1
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Module Selector Strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {modules.map((mod, idx) => {
          const isActive = idx === activeIdx;
          const done = completedIds.includes(mod.id);
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                isActive
                  ? "border-[#A9DFD8]/60 bg-[#A9DFD8]/10 text-white"
                  : "border-[#2C2D3A] bg-[#21222D] text-[#87888C] hover:border-[#3A3B4B] hover:text-zinc-200"
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className={`font-mono text-[11px] font-bold ${
                    isActive ? "text-[#A9DFD8]" : "text-zinc-400"
                  }`}
                >
                  {mod.code}
                </span>
                {done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#A9DFD8]" />
                ) : (
                  <Circle className="h-3.5 w-3.5 text-zinc-600" />
                )}
              </div>
              <span className="mt-1.5 line-clamp-2 text-[11px] font-medium leading-snug text-zinc-200">
                {mod.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Foundation Lesson */}
      <article className="space-y-6 rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5 sm:p-6">
        {/* Module Title Bar */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#2C2D3A] pb-4">
          <div>
            <div className="flex items-center gap-2 text-[11px]">
              <span className="rounded bg-[#A9DFD8]/15 px-2 py-0.5 font-mono font-semibold text-[#A9DFD8]">
                {active.code}
              </span>
              <span className="inline-flex items-center gap-1 text-[#87888C]">
                <Clock className="h-3 w-3" />
                {active.readTime} read
              </span>
            </div>
            <h2 className="mt-1.5 text-xl font-bold text-white">
              {active.title}
            </h2>
            <p className="mt-1 text-xs text-zinc-400">{active.tagline}</p>
          </div>

          <button
            type="button"
            onClick={() => toggleCompleted(active.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              isCompleted
                ? "border-[#A9DFD8]/40 bg-[#A9DFD8]/15 text-[#A9DFD8]"
                : "border-[#2C2D3A] bg-[#171821] text-zinc-300 hover:border-[#A9DFD8]/40 hover:text-white"
            }`}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Completed
              </>
            ) : (
              <>
                <Circle className="h-3.5 w-3.5" />
                Mark Complete
              </>
            )}
          </button>
        </div>

        {/* Summary */}
        <p className="text-sm leading-relaxed text-zinc-300">
          {active.summary}
        </p>

        {/* Visual Mental Model Diagram */}
        <div className="rounded-xl border border-[#2C2D3A] bg-[#171821] p-4">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#A9DFD8]">
            <BookOpen className="h-3.5 w-3.5" />
            {active.diagramTitle}
          </div>
          <pre className="overflow-x-auto font-mono text-[11.5px] leading-relaxed text-zinc-200">
            {active.diagramAscii}
          </pre>
        </div>

        {/* Detailed Walkthrough */}
        <div className="text-[13.5px] leading-relaxed">
          <RichMarkdown content={active.contentMd} />
        </div>

        {/* Java / TypeScript / Python Side-by-Side Snippets */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
            <Code2 className="h-4 w-4 text-[#A9DFD8]" />
            {active.codeTitle}
          </div>
          <PatternTemplateTabs
            templateJava={active.codeJava}
            templateCpp={active.codeCpp}
            templateTs={active.codeTs}
            templatePython={active.codePython}
          />
        </div>

        {/* Common Beginner Mistakes */}
        <div className="rounded-xl border border-[#FEB95A]/25 bg-[#FEB95A]/5 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FEB95A]">
            <AlertTriangle className="h-3.5 w-3.5" />
            Common Beginner Mistakes to Avoid
          </div>
          <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-zinc-300">
            {active.commonMistakes.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>

        {/* Try These First Links + Next Module */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#2C2D3A] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#87888C]">
              Try Next:
            </span>
            {active.practiceLinks.map((pl) => (
              <Link
                key={pl.href}
                href={pl.href}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2C2D3A] bg-[#171821] px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-[#A9DFD8]/50 hover:text-white"
              >
                <span>{pl.label}</span>
                <span className="rounded bg-[#A9DFD8]/15 px-1.5 py-0.5 font-mono text-[10px] text-[#A9DFD8]">
                  {pl.badge}
                </span>
              </Link>
            ))}
          </div>

          {activeIdx + 1 < modules.length ? (
            <button
              type="button"
              onClick={handleCompleteAndNext}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#A9DFD8] px-4 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90"
            >
              Complete &amp; Next: {modules[activeIdx + 1].code}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <Link
              href="/patterns/two-pointers"
              onClick={() => {
                if (!completedIds.includes(active.id)) {
                  persistCompleted([...completedIds, active.id]);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#A9DFD8] px-4 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90"
            >
              Start Pattern #1: Two Pointers
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </article>
    </main>
  );
}
